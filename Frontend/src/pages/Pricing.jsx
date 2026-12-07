import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowLeft, Check } from "lucide-react";

export default function Pricing() {
  const navigate = useNavigate();

  const plans = [
    {
      key: "free",
      name: "Free",
      price: 0,
      credits: 100,
      desc: "Perfect to explore GenWeb.ai features.",
      features: [
        "AI Website Generator",
        "Responsive HTML output",
        "Basic animations",
      ],
      popular: false,
      button: "Get Started",
    },
    {
      key: "pro",
      name: "Pro",
      price: 499,
      credits: 500,
      desc: "For creators & freelance designers.",
      features: [
        "Everything in Free",
        "Faster generation speeds",
        "Unlimited chat refinements",
        "Instant live hosting",
      ],
      popular: true,
      button: "Upgrade to Pro",
    },
    {
      key: "ultra",
      name: "Ultra",
      price: 1499,
      credits: 1000,
      desc: "For teams & power agencies.",
      features: [
        "1000 generation credits",
        "Highest priority queue",
        "Custom slug domain setup",
        "Dedicated support",
      ],
      popular: false,
      button: "Contact Sales",
    },
  ];

  const handleBuy = (planKey) => {
    if (planKey === "free") {
      navigate("/dashboard");
    }
  };

  return (
    <div className="min-h-screen bg-black text-white px-6 py-16 max-w-7xl mx-auto">
      <button
        onClick={() => navigate("/")}
        className="flex items-center gap-2 text-zinc-400 hover:text-white mb-10 text-sm"
      >
        <ArrowLeft size={16} /> Back
      </button>

      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-bold mb-4">
          Simple, Transparent Pricing
        </h1>
        <p className="text-zinc-400 text-sm">
          Buy credits once and build anytime.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {plans.map((p) => (
          <motion.div
            key={p.key}
            whileHover={{ y: -6 }}
            className={`rounded-3xl p-8 border flex flex-col justify-between ${
              p.popular
                ? "bg-zinc-900 border-indigo-500 shadow-2xl shadow-indigo-500/10"
                : "bg-zinc-950 border-white/10"
            }`}
          >
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold">{p.name}</h3>
                {p.popular && (
                  <span className="text-xs px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                    Popular
                  </span>
                )}
              </div>

              <div className="text-3xl font-extrabold mb-2">
                ₹{p.price}{" "}
                <span className="text-xs text-zinc-500 font-normal">/ one-time</span>
              </div>
              <p className="text-xs text-zinc-400 mb-6">{p.desc}</p>

              <div className="space-y-3 mb-8">
                {p.features.map((feat, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-zinc-300">
                    <Check size={14} className="text-emerald-400" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => handleBuy(p.key)}
              disabled={p.key !== "free"}
              className={`w-full py-3 rounded-xl font-semibold text-xs transition ${
                p.popular
                  ? "bg-indigo-600 hover:bg-indigo-500 text-white"
                  : "bg-white hover:bg-zinc-200 text-black"
              } disabled:cursor-not-allowed disabled:opacity-50`}
            >
              {p.key === "free" ? p.button : "Coming soon"}
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
