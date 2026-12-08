import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import { signInWithPopup } from "firebase/auth";
import axios from "axios";
import { Eye, EyeOff, Hexagon } from "lucide-react";
import { auth, provider } from "../firebase";
import { setUser } from "../redux/userSlice";
import { serverUrl } from "../App";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const [isSignup, setIsSignup] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  const redirectAfterAuth = () => {
    const destination = location.state?.from || "/";
    navigate(destination, { replace: true });
  };

  const completeAuth = (data) => {
    if (data?.token) {
      localStorage.setItem("token", data.token);
    }
    dispatch(setUser(data));
    redirectAfterAuth();
  };

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setError("");

    if (isSignup && !name.trim()) {
      setError("Please enter your full name.");
      return;
    }
    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);
      const endpoint = isSignup ? "/api/auth/register" : "/api/auth/login";
      const payload = isSignup
        ? { Name: name.trim(), email: email.trim(), password }
        : { email: email.trim(), password };

      const res = await axios.post(`${serverUrl}${endpoint}`, payload, {
        withCredentials: true,
      });

      if (res.data) {
        completeAuth(res.data);
      }
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        (isSignup ? "Unable to create account." : "Invalid email or password.")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setError("");
    try {
      setGoogleLoading(true);
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const res = await axios.post(
        `${serverUrl}/api/auth/google`,
        {
          Name: user.displayName,
          email: user.email,
          avatar: user.photoURL,
        },
        { withCredentials: true }
      );

      if (res.data) {
        completeAuth(res.data);
      }
    } catch (err) {
      console.error("Google Auth Error:", err);
      setError("Google sign-in failed. Please try again.");
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-2 bg-white text-zinc-900">
      {/* Left Visual Panel */}
      <div
        className="hidden lg:flex flex-col justify-between p-12 xl:p-16 text-white bg-cover bg-center"
        style={{
          backgroundImage:
            "linear-gradient(180deg, rgba(0, 0, 0, 0.3) 0%, rgba(0, 0, 0, 0.18) 50%, rgba(0, 0, 0, 0.58) 100%), url('/xyz.jpg')",
        }}
      >
        <button
          type="button"
          onClick={() => navigate("/")}
          className="flex items-center gap-2.5 text-xl font-semibold tracking-tight w-fit cursor-pointer"
        >
          <Hexagon size={24} className="stroke-[2.2]" />
          <span>
            BuildFlow<span className="text-white/70">.ai</span>
          </span>
        </button>

        <div className="max-w-md">
          <h2 className="text-3xl xl:text-4xl font-medium tracking-tight leading-snug mb-3">
            Build your presence on web
          </h2>
          <p className="text-sm text-white/80 font-light leading-relaxed mb-8">
            Describe what you need, preview instantly, and customize your site
            in real-time. Clean layouts, responsive code, and one-click deploy.
          </p>
          <p className="text-xs text-white/60">
            Copyright {new Date().getFullYear()} BuildFlow.ai
          </p>
        </div>
      </div>

      {/* Right Auth Form Panel */}
      <div className="flex flex-col justify-center items-center px-6 sm:px-12 py-12 bg-white">
        <div className="w-full max-w-md">
          {/* Mobile Brand Header */}
          <button
            type="button"
            onClick={() => navigate("/")}
            className="lg:hidden flex items-center gap-2 text-lg font-semibold text-zinc-900 mb-8 cursor-pointer"
          >
            <Hexagon size={20} className="stroke-[2.2]" />
            <span>
              BuildFlow<span className="text-zinc-400">.ai</span>
            </span>
          </button>

          <h1 className="text-3xl font-semibold text-zinc-900 tracking-tight">
            {isSignup ? "Create an account" : "Sign in"}
          </h1>
          <p className="text-sm text-zinc-500 mt-1.5 mb-8">
            {isSignup
              ? "Start building AI-powered websites in seconds."
              : "Enter your credentials to access your website builder."}
          </p>

          {error && (
            <div className="mb-5 rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-600">
              {error}
            </div>
          )}

          <form onSubmit={handleEmailAuth} className="space-y-6">
            {isSignup && (
              <div>
                <label className="block text-[11px] font-semibold tracking-wider uppercase text-zinc-400 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  disabled={loading || googleLoading}
                  className="w-full py-2.5 border-b border-zinc-200 focus:border-zinc-900 outline-none text-sm text-zinc-900 placeholder:text-zinc-300 bg-transparent transition"
                />
              </div>
            )}

            <div>
              <label className="block text-[11px] font-semibold tracking-wider uppercase text-zinc-400 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                disabled={loading || googleLoading}
                className="w-full py-2.5 border-b border-zinc-200 focus:border-zinc-900 outline-none text-sm text-zinc-900 placeholder:text-zinc-300 bg-transparent transition"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold tracking-wider uppercase text-zinc-400 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  disabled={loading || googleLoading}
                  className="w-full py-2.5 pr-9 border-b border-zinc-200 focus:border-zinc-900 outline-none text-sm text-zinc-900 placeholder:text-zinc-300 bg-transparent transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-0 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || googleLoading}
              className="w-full h-11 rounded-lg bg-gradient-to-r from-indigo-900 via-purple-700 to-pink-600 text-white font-medium text-sm shadow-md hover:opacity-95 disabled:opacity-50 transition cursor-pointer"
            >
              {loading
                ? "Please wait..."
                : isSignup
                  ? "Create account"
                  : "Sign in"}
            </button>
          </form>

          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-zinc-200" />
            <span className="text-xs text-zinc-400">or</span>
            <div className="flex-1 h-px bg-zinc-200" />
          </div>

          <button
            type="button"
            onClick={handleGoogleAuth}
            disabled={loading || googleLoading}
            className="w-full h-11 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700 font-medium text-sm flex items-center justify-center gap-3 disabled:opacity-50 transition cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>
              {googleLoading ? "Signing in..." : "Continue with Google"}
            </span>
          </button>

          <p className="mt-7 text-center text-xs text-zinc-500">
            {isSignup ? "Already have an account? " : "New to BuildFlow.ai? "}
            <button
              type="button"
              onClick={() => {
                setIsSignup((prev) => !prev);
                setError("");
              }}
              className="font-medium text-zinc-900 hover:underline cursor-pointer"
            >
              {isSignup ? "Sign in" : "Create an account"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
