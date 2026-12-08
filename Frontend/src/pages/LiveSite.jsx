import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { serverUrl } from "../App";

export default function LiveSite() {
  const { slug } = useParams();
  const [html, setHtml] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSite = async () => {
      try {
        setLoading(true);
        setError("");
        const res = await axios.get(`${serverUrl}/api/website/get-by-slug/${slug}`);
        if (res.data?.latestCode) {
          setHtml(res.data.latestCode);
        } else {
          setError("Site content not found.");
        }
      } catch (err) {
        setError(err?.response?.data?.message || "Site not found.");
      } finally {
        setLoading(false);
      }
    };
    if (slug) fetchSite();
  }, [slug]);

  if (loading) {
    return (
      <div className="h-screen bg-black text-zinc-400 flex items-center justify-center text-sm">
        Loading site...
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen bg-black text-red-400 flex items-center justify-center text-sm">
        {error}
      </div>
    );
  }

  return (
    <iframe
      srcDoc={html}
      title="Live Site"
      sandbox="allow-scripts allow-same-origin allow-forms allow-modals"
      className="w-screen h-screen border-none bg-white"
    />
  );
}
