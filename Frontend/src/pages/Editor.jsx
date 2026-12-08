import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Code2, Monitor, Globe, Send, X, Check, Share2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import Editor from "@monaco-editor/react";
import axios from "axios";
import { serverUrl } from "../App";
import { deployWebsite } from "../utils/deployWebsite";

export default function WebsiteEditor() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [website, setWebsite] = useState(null);
  const [code, setCode] = useState("");
  const [messages, setMessages] = useState([]);
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [showFullPreview, setShowFullPreview] = useState(false);
  const [error, setError] = useState("");
  const [deploying, setDeploying] = useState(false);
  const [deployError, setDeployError] = useState("");
  const [copiedUrl, setCopiedUrl] = useState(false);

  const iframeRef = useRef(null);

  // Fetch website by ID
  useEffect(() => {
    const fetchWebsite = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${serverUrl}/api/website/get-by-id/${id}`, {
          withCredentials: true,
        });
        if (res.data) {
          setWebsite(res.data);
          setCode(res.data.latestCode || "");
          setMessages(res.data.conversation || []);
        }
      } catch (err) {
        setError(err?.response?.data?.message || "Error loading website");
      } finally {
        setLoading(false);
      }
    };
    fetchWebsite();
  }, [id]);

  // Update iframe preview on code change
  useEffect(() => {
    if (!iframeRef.current || !code) return;
    const blob = new Blob([code], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    iframeRef.current.src = url;

    return () => URL.revokeObjectURL(url);
  }, [code]);

  // Handle refinement/update prompt
  const handleUpdate = async () => {
    if (!prompt.trim() || updating) return;

    const currentPrompt = prompt;
    setPrompt("");
    setUpdating(true);

    // Optimistically update messages
    setMessages((prev) => [...prev, { role: "user", content: currentPrompt }]);

    try {
      const res = await axios.post(
        `${serverUrl}/api/website/update/${id}`,
        { prompt: currentPrompt },
        { withCredentials: true }
      );

      if (res.data?.code) {
        setCode(res.data.code);
        setMessages((prev) => [
          ...prev,
          { role: "ai", content: res.data.message || "Updated successfully!" },
        ]);
      }
    } catch (err) {
      console.error("Update error:", err);
    } finally {
      setUpdating(false);
    }
  };

  const deployedUrl = website?.slug
    ? `${window.location.origin}/site/${website.slug}`
    : website?.deployURL || "";

  const handleDeploy = async () => {
    if (deploying) return;

    try {
      setDeploying(true);
      setDeployError("");
      const { liveUrl, data } = await deployWebsite(id);
      setWebsite((prev) =>
        prev
          ? {
              ...prev,
              deploy: true,
              slug: data?.slug || prev.slug,
              deployURL: liveUrl,
            }
          : prev
      );
    } catch (err) {
      console.error("Deploy error:", err);
      setDeployError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to deploy website."
      );
    } finally {
      setDeploying(false);
    }
  };

  const handleCopyDeployedUrl = () => {
    if (!deployedUrl) return;
    navigator.clipboard.writeText(deployedUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  if (loading) {
    return (
      <div className="h-screen bg-black text-white flex items-center justify-center">
        Loading editor...
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen bg-black text-red-400 flex items-center justify-center">
        {error}
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex flex-col md:flex-row bg-black text-white overflow-hidden">
      {/* Left Column: Chat / Control Panel */}
      <aside className="w-full md:w-96 h-1/2 md:h-full flex flex-col border-r border-white/10 bg-zinc-950">
        <div className="h-14 px-4 border-b border-white/10 flex items-center gap-3">
          <button
            onClick={() => navigate("/dashboard")}
            className="p-1.5 hover:bg-white/5 rounded-lg text-zinc-400 hover:text-white"
          >
            <ArrowLeft size={16} />
          </button>
          <span className="font-semibold text-sm truncate">{website?.title}</span>
        </div>

        {/* Message Log */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((m, index) => (
            <div
              key={index}
              className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-xs leading-relaxed ${
                m.role === "user"
                  ? "ml-auto bg-white text-black font-medium"
                  : "mr-auto bg-zinc-900 border border-white/10 text-zinc-300"
              }`}
            >
              {m.content}
            </div>
          ))}
          {updating && (
            <div className="text-xs text-zinc-500 animate-pulse">
              AI is updating code...
            </div>
          )}
        </div>

        {/* Chat Input */}
        <div className="p-3 border-t border-white/10 flex items-center gap-2">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleUpdate()}
            placeholder="Describe changes (e.g., make background darker)..."
            className="flex-1 bg-zinc-900 border border-white/10 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-white/30"
          />
          <button
            onClick={handleUpdate}
            disabled={updating || !prompt.trim()}
            className="p-2.5 rounded-xl bg-white text-black hover:bg-zinc-200 disabled:opacity-30 transition"
          >
            <Send size={15} />
          </button>
        </div>
      </aside>

      {/* Right Column: Live Preview & Tools */}
      <main className="flex-1 h-1/2 md:h-full flex flex-col">
        {/* Top Preview Bar */}
        <div className="h-14 px-4 border-b border-white/10 bg-zinc-950 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-xs text-zinc-400 shrink-0">Live Preview</span>
            {deployError && (
              <span className="text-xs text-red-400 truncate">{deployError}</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowCode(true)}
              className="p-2 hover:bg-white/5 rounded-lg text-zinc-400 hover:text-white"
              title="View Code"
            >
              <Code2 size={16} />
            </button>
            <button
              onClick={() => setShowFullPreview(true)}
              className="p-2 hover:bg-white/5 rounded-lg text-zinc-400 hover:text-white"
              title="Full Screen Preview"
            >
              <Monitor size={16} />
            </button>
            {website?.deploy && deployedUrl && (
              <button
                onClick={handleCopyDeployedUrl}
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium flex items-center gap-1.5 text-zinc-300 transition"
                title="Copy live site link"
              >
                {copiedUrl ? <Check size={13} className="text-emerald-400" /> : <Share2 size={13} />}
                <span>{copiedUrl ? "Copied" : "Copy Link"}</span>
              </button>
            )}
            <button
              onClick={handleDeploy}
              disabled={deploying}
              className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <Globe size={13} />
              <span>{deploying ? "Deploying..." : "Deploy"}</span>
            </button>
          </div>
        </div>

        {/* Live Iframe */}
        <div className="flex-1 bg-white">
          <iframe
            ref={iframeRef}
            title="preview"
            sandbox="allow-scripts allow-same-origin allow-forms allow-modals"
            className="w-full h-full border-none"
          />
        </div>
      </main>

      {/* Code Drawer (Monaco) */}
      <AnimatePresence>
        {showCode && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            className="fixed inset-y-0 right-0 z-50 w-full md:w-[45%] bg-zinc-950 border-l border-white/10 flex flex-col shadow-2xl"
          >
            <div className="h-12 px-4 border-b border-white/10 flex items-center justify-between">
              <span className="text-xs font-mono text-zinc-400">index.html</span>
              <button
                onClick={() => setShowCode(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex-1">
              <Editor
                height="100%"
                defaultLanguage="html"
                theme="vs-dark"
                value={code}
                onChange={(newVal) => setCode(newVal || "")}
                options={{ minimap: { enabled: false }, fontSize: 13 }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full Preview Modal */}
      <AnimatePresence>
        {showFullPreview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black flex flex-col"
          >
            <div className="h-12 px-4 bg-zinc-950 border-b border-white/10 flex items-center justify-between">
              <span className="text-xs text-zinc-400">Full Preview</span>
              <button
                onClick={() => setShowFullPreview(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>
            <iframe
              srcDoc={code}
              title="full-preview"
              sandbox="allow-scripts allow-same-origin allow-forms allow-modals"
              className="flex-1 w-full border-none bg-white"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
