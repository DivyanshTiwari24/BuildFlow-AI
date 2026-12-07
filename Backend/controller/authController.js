import jwt from "jsonwebtoken";
import User from "../models/usermodel.js";

const isProduction = process.env.NODE_ENV === "production";

const getCookieOptions = () => ({
  httpOnly: true,
  secure: true,
  sameSite: "none",
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
});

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

    const token = jwt.sign({ id: user._id }, process.env.T_SECR, {
      expiresIn: "7d",
    });

    res.cookie("ToKen", token, getCookieOptions());

    return res.status(200).json({
      _id: user._id,
      Name: user.Name,
      email: user.email,
      avatar: user.avatar,
      credit: user.credit,
      plan: user.plan,
      token,
    });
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
