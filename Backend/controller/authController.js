import crypto from "crypto";
import jwt from "jsonwebtoken";
import User from "../models/usermodel.js";

const isProduction = process.env.NODE_ENV === "production";

const getCookieOptions = () => ({
  httpOnly: true,
  secure: true,
  sameSite: "none",
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
});

const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
};

const verifyPassword = (password, storedHash) => {
  const [salt, key] = storedHash.split(":");
  if (!salt || !key) return false;
  const derivedBuffer = crypto.scryptSync(password, salt, 64);
  const keyBuffer = Buffer.from(key, "hex");
  if (derivedBuffer.length !== keyBuffer.length) return false;
  return crypto.timingSafeEqual(derivedBuffer, keyBuffer);
};

const sendAuthResponse = (res, user, statusCode = 200) => {
  const token = jwt.sign({ id: user._id }, process.env.T_SECR, {
    expiresIn: "7d",
  });

  res.cookie("ToKen", token, getCookieOptions());

  return res.status(statusCode).json({
    _id: user._id,
    Name: user.Name,
    email: user.email,
    avatar: user.avatar,
    credit: user.credit,
    plan: user.plan,
    token,
  });
};

export const register = async (req, res) => {
  try {
    const { Name, email, password } = req.body;

    if (!Name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ message: "An account with this email already exists" });
    }

    const user = await User.create({
      Name: Name.trim(),
      email: normalizedEmail,
      password: hashPassword(password),
    });

    return sendAuthResponse(res, user, 201);
  } catch (error) {
    console.error("Register error:", error);
    return res.status(500).json({ message: "Registration failed" });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select("+password");

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    if (!user.password) {
      return res.status(400).json({
        message: "This account uses Google Sign-In. Please continue with Google.",
      });
    }

    if (!verifyPassword(password, user.password)) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    return sendAuthResponse(res, user, 200);
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: "Login failed" });
  }
};

export const googleAuth = async (req, res) => {
  try {
    const { Name, email, avatar } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    let user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      user = await User.create({
        Name,
        email: normalizedEmail,
        avatar,
      });
    } else {
      // Optional: keep profile info synced if changed
      if (Name && user.Name !== Name) user.Name = Name;
      if (avatar && user.avatar !== avatar) user.avatar = avatar;
      await user.save();
    }

    return sendAuthResponse(res, user, 200);
  } catch (error) {
    console.error("Google auth error:", error);
    return res.status(500).json({ message: "Google authentication failed" });
  }
};

export const logout = async (req, res) => {
  try {
    res.clearCookie("ToKen", {
      httpOnly: true,
      secure: true,
      sameSite: "none",
    });

    return res.status(200).json({ message: "Logged out" });
  } catch (error) {
    console.error("Logout error:", error);
    return res.status(500).json({ message: "Logout failed" });
  }
};
