import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, Globe, Check, Share2 } from "lucide-react";
import axios from "axios";
import { serverUrl } from "../App";

export default function Dashboard() {
  const { userData } = useSelector((state) => state.user);
  const navigate = useNavigate();

  const [websites, setWebsites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState(null);

  const fetchWebsites = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${serverUrl}/api/website/get-all`, {
        withCredentials: true,
      });
      setWebsites(res.data);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load websites");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWebsites();
  }, []);

  const handleDeploy = async (e, websiteId) => {
    e.stopPropagation();
    try {
      const res = await axios.get(`${serverUrl}/api/website/deploy/${websiteId}`, {
        withCredentials: true,
      });
      if (res.data?.url) {
        window.open(res.data.url, "_blank");
        fetchWebsites();
      }
    } catch (err) {
      console.error("Deploy Error:", err);
    }
  };

  const handleCopyLink = (e, website) => {
    e.stopPropagation();
    const url = `${window.location.origin}/site/${website.slug}`;
    navigator.clipboard.writeText(url);
    setCopiedId(website._id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Top Bar */}
      <div className="sticky top-0 z-40 h-16 border-b border-white/10 bg-black/60 backdrop-blur-xl flex items-center justify-between px-6 md:px-12">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/")}
            className="p-2 hover:bg-white/5 rounded-lg text-zinc-400 hover:text-white transition"
          >
            <ArrowLeft size={18} />
          </button>
          <h1 className="text-lg font-semibold">Dashboard</h1>
        </div>

        <button
          onClick={() => navigate("/generate")}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-black text-sm font-semibold hover:bg-zinc-200 transition"
        >
          <Plus size={16} />
          <span>New Website</span>
        </button>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="mb-10">
          <p className="text-sm text-zinc-400">Welcome back,</p>
          <h2 className="text-3xl font-bold">{userData?.Name || "Creator"}</h2>
        </div>

        {loading ? (
          <p className="text-center py-20 text-zinc-500">Loading your websites...</p>
        ) : error ? (
          <p className="text-center py-20 text-red-400">{error}</p>
        ) : websites.length === 0 ? (
          <div className="text-center py-24 border border-dashed border-white/10 rounded-3xl">
            <h3 className="text-xl font-semibold mb-2">No websites yet</h3>
            <p className="text-sm text-zinc-400 mb-6">
              Create your first website with prompt engineering.
            </p>
            <button
              onClick={() => navigate("/generate")}
              className="px-5 py-2.5 rounded-xl bg-white text-black text-sm font-semibold"
            >
              Generate Website
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {websites.map((w, index) => (
              <motion.div
                key={w._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ y: -6 }}
                onClick={() => navigate(`/editor/${w._id}`)}
                className="cursor-pointer rounded-2xl bg-zinc-900/40 border border-white/10 overflow-hidden hover:border-white/20 transition flex flex-col justify-between"
              >
                <div>
                  <div className="h-44 bg-zinc-950 relative overflow-hidden border-b border-white/10">
                    <iframe
                      srcDoc={w.latestCode}
                      title={w.title}
                      className="w-[140%] h-[140%] scale-[0.72] origin-top-left pointer-events-none bg-white"
                    />
                    <div className="absolute inset-0 bg-black/20" />
                  </div>

                  <div className="p-5">
                    <h3 className="font-semibold text-lg truncate">{w.title}</h3>
                    <p className="text-xs text-zinc-500 mt-1">
                      Last updated: {new Date(w.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="p-5 pt-0">
                  {w.deploy ? (
                    <button
                      onClick={(e) => handleCopyLink(e, w)}
                      className={`w-full py-2.5 rounded-xl flex items-center justify-center gap-2 text-xs font-medium border transition ${
                        copiedId === w._id
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                          : "bg-white/5 text-zinc-300 border-white/10 hover:bg-white/10"
                      }`}
                    >
                      {copiedId === w._id ? (
                        <>
                          <Check size={14} /> Link Copied!
                        </>
                      ) : (
                        <>
                          <Share2 size={14} /> Share Link
                        </>
                      )}
                    </button>
                  ) : (
                    <button
                      onClick={(e) => handleDeploy(e, w._id)}
                      className="w-full py-2.5 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 hover:bg-indigo-600/30 flex items-center justify-center gap-2 text-xs font-medium transition"
                    >
                      <Globe size={14} />
                      <span>Deploy Live</span>
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
