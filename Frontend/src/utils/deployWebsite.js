import axios from "axios";
import { serverUrl } from "../App";

/**
 * Opens a placeholder tab synchronously on user click to prevent popup blocking,
 * deploys the website via the backend API, and redirects the tab to the live URL.
 */
export async function deployWebsite(websiteId) {
  const newTab = window.open("", "_blank");
  if (newTab) {
    try {
      newTab.document.title = "Deploying site...";
      newTab.document.body.style.background = "#000";
      newTab.document.body.style.color = "#a1a1aa";
      newTab.document.body.style.fontFamily = "system-ui, sans-serif";
      newTab.document.body.style.display = "flex";
      newTab.document.body.style.alignItems = "center";
      newTab.document.body.style.justifyContent = "center";
      newTab.document.body.style.height = "100vh";
      newTab.document.body.style.margin = "0";
      newTab.document.body.textContent = "Deploying your website...";
    } catch {
      // Ignore cross-window access errors
    }
  }

  try {
    const res = await axios.get(`${serverUrl}/api/website/deploy/${websiteId}`, {
      withCredentials: true,
    });
    const liveUrl = res.data?.slug
      ? `${window.location.origin}/site/${res.data.slug}`
      : res.data?.url;

    if (!liveUrl) {
      if (newTab && !newTab.closed) newTab.close();
      throw new Error("Deploy failed: no live URL returned.");
    }

    if (newTab && !newTab.closed) {
      newTab.location.href = liveUrl;
    } else {
      window.open(liveUrl, "_blank");
    }

    return { liveUrl, data: res.data };
  } catch (err) {
    if (newTab && !newTab.closed) newTab.close();
    throw err;
  }
}
