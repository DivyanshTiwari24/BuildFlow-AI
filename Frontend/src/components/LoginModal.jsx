import React from "react";
import { motion } from "motion/react";
import { signInWithPopup } from "firebase/auth";
import { auth, provider } from "../firebase";
import axios from "axios";
import { useDispatch } from "react-redux";
import { setUser } from "../redux/userSlice";
import { serverUrl } from "../App";
import { X } from "lucide-react";

export default function LoginModal({ isOpen, onClose }) {
  const dispatch = useDispatch();

  if (!isOpen) return null;

  const handleGoogleAuth = async () => {
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      const idToken = await user.getIdToken();
      // Fields sent to backend
      const res = await axios.post(
        `${serverUrl}/api/auth/google`,
        {
          Name: user.displayName,
          email: user.email,
          avatar: user.photoURL,
        },
        // idToken,
        { withCredentials: true }
      );

      if (res.data) {
        if (res.data.token) {
          localStorage.setItem("token", res.data.token);
        }
        dispatch(setUser(res.data));
        onClose();
      }
    } catch (error) {
      console.error("Google Auth Error:", error);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-100 flex items-center justify-center bg-black/80 backdrop-blur-md px-4"
    >
      <motion.div
        initial={{ scale: 0.88, opacity: 0, y: 60 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 40 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-3xl bg-zinc-900 border border-white/10 p-8 text-center shadow-2xl"
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-zinc-400 hover:text-white"
        >
          <X size={20} />
        </button>

        <span className="inline-block mb-6 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-zinc-300">
          AI Powered Website Builder
        </span>

        <h2 className="text-3xl font-semibold mb-3 tracking-tight">
          Welcome to <span className="text-indigo-400">BuildFlow.ai</span>
        </h2>
        <p className="text-zinc-400 text-sm mb-8">
          Sign in to generate, customize, and deploy websites with AI.
        </p>

        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleGoogleAuth}
          className="relative w-full h-13 rounded-xl bg-white text-black font-semibold flex items-center justify-center gap-3 shadow-lg hover:bg-zinc-100 transition cursor-pointer"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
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
          <span>Continue with Google</span>
        </motion.button>

        <p className="mt-6 text-xs text-zinc-500 leading-relaxed">
          By continuing, you agree to our terms of service and privacy policy.
        </p>
      </motion.div>
    </motion.div>
  );
}
