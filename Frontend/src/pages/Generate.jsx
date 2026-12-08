import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import axios from "axios";
import { serverUrl } from "../App";

export default function Generate() {
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [error, setError] = useState("");

  const phases = [
    "Analyzing your idea...",
    "Designing layout & structure...",
    "Writing clean HTML, CSS, and JavaScript...",
    "Applying animations & responsiveness...",
    "Final quality checks...",
  ];

  useEffect(() => {
    if (!loading) {
      setProgress(0);
      setPhaseIndex(0);
      return;
    }

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 95) return prev;
        const next = prev + 1;
        setPhaseIndex(Math.floor((next / 100) * phases.length));
        return next;
      });
    }, 1200);

    return () => clearInterval(interval);
  }, [loading]);

  const handleGenerate = async () => {
    if (!prompt.trim() || loading) return;

    try {
      setLoading(true);
      setError("");

      const res = await axios.post(
        `${serverUrl}/api/website/generate`,
        { prompt },
        { withCredentials: true }
      );

      if (res.data?.websiteId) {
        setProgress(100);
        navigate(`/editor/${res.data.websiteId}`);
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to generate website.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent text-white flex flex-col justify-between">
      {/* Top Bar */}
      <div className="h-16 border-b border-white/10 px-6 md:px-12 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/dashboard")}
            className="p-2 hover:bg-white/5 rounded-lg text-zinc-400 hover:text-white"
          >
            <ArrowLeft size={18} />
          </button>
          <span className="font-bold">
            GenWeb<span className="text-zinc-500">.ai</span>
          </span>
        </div>
      </div>

      {/* Main Form */}
      <div className="max-w-3xl mx-auto w-full px-6 py-12">
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-bold mb-3 tracking-tight">
            Build with Real AI Power
          </h1>
          <p className="text-sm text-zinc-400">
            This process takes quality-first approach. Be descriptive.
          </p>
        </div>

        <div className="relative mb-6">
          <textarea
            rows={5}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={loading}
            placeholder="e.g. Create a sleek coffee shop landing page with menu, reviews, and dark theme..."
            className="w-full rounded-2xl bg-zinc-900 border border-white/10 p-5 text-sm placeholder:text-zinc-600 focus:outline-none focus:border-white/30 resize-none"
          />
        </div>

        {error && <p className="text-red-400 text-xs mb-4 text-center">{error}</p>}

        <div className="flex justify-center">
          <motion.button
            whileHover={{ scale: loading ? 1 : 1.03 }}
            whileTap={{ scale: loading ? 1 : 0.98 }}
            onClick={handleGenerate}
            disabled={loading || !prompt.trim()}
            className={`px-8 py-3.5 rounded-xl font-semibold text-sm transition ${
              loading || !prompt.trim()
                ? "bg-white/20 text-white/40 cursor-not-allowed"
                : "bg-white text-black hover:bg-zinc-200"
            }`}
          >
            {loading ? "Generating Site..." : "Generate Website"}
          </motion.button>
        </div>

        {/* Progress Bar */}
        {loading && (
          <div className="mt-10 p-6 rounded-2xl bg-zinc-900/60 border border-white/10 text-center">
            <div className="flex justify-between text-xs text-zinc-400 mb-2">
              <span>{phases[phaseIndex]}</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-zinc-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-pink-500 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-3 text-xs text-zinc-500">
              Estimated time: 1 - 2 minutes
            </p>
          </div>
        )}
      </div>

      <div className="py-6 text-center text-xs text-zinc-600">
        Takes 50 credits per generation.
      </div>
    </div>
  );
}
