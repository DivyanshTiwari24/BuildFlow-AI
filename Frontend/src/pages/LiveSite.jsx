import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { serverUrl } from "../App";

export default function LiveSite() {
  const { slug } = useParams();
  const [html, setHtml] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSite = async () => {
      try {
        const res = await axios.get(`${serverUrl}/api/website/get-by-slug/${slug}`);
        if (res.data?.latestCode) {
          setHtml(res.data.latestCode);
        } else {
          setError("Site content not found.");
        }
      } catch (err) {
        setError("Site not found.");
      }
    };
    fetchSite();
  }, [slug]);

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
      sandbox="allow-scripts allow-same-origin allow-forms"
      className="w-screen h-screen border-none"
    />
  );
}
