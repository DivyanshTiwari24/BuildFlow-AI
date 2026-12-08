import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Coins, LayoutDashboard, LogOut } from "lucide-react";
import axios from "axios";
import { serverUrl } from "../App";
import { setUser } from "../redux/userSlice";
import LoginModal from "../components/LoginModal";

export default function Home() {
  const { userData } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [openLogin, setOpenLogin] = useState(false);
  const [openProfile, setOpenProfile] = useState(false);
  const [websites, setWebsites] = useState([]);

  useEffect(() => {
    if (!userData) return;
    const fetchWebsites = async () => {
      try {
        const res = await axios.get(`${serverUrl}/api/website/get-all`, {
          withCredentials: true,
        });
        if (res.data) setWebsites(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchWebsites();
  }, [userData]);

  const handleLogout = async () => {
    try {
      await axios.get(`${serverUrl}/api/auth/logout`, { withCredentials: true });
      localStorage.removeItem("token");
      dispatch(setUser(null));
      setOpenProfile(false);
    } catch (err) {
      console.error("Logout Error:", err);
    }
  };

  const highlights = [
    { title: "Instant AI Generation", desc: "Clean, production-ready HTML, CSS, and interactive JavaScript." },
    { title: "Adaptive Design", desc: "Responsive layouts tailored for mobile, tablet, and desktop screens." },
    { title: "One-Click Launch", desc: "Publish live immediately with shareable custom site URLs." },
  ];

  return (
    <div className="min-h-screen bg-transparent text-white">
      {/* Header */}
      <header className="fixed top-0 inset-x-0 z-40 h-16 bg-transparent flex items-center justify-between px-6 md:px-12">
        <div className="text-xl font-semibold tracking-tight">
          GenWeb<span className="text-white/60">.ai</span>
        </div>

        <div className="flex items-center gap-5">
          <button
            onClick={() => navigate("/pricing")}
            className="text-sm text-white/80 hover:text-white transition cursor-pointer"
          >
            Pricing
          </button>

          {userData ? (
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate("/pricing")}
                className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-amber-400"
              >
                <Coins size={14} />
                <span>{userData?.credit ?? 0} Credits</span>
              </button>

              <div className="relative">
                <button
                  onClick={() => setOpenProfile(!openProfile)}
                  className="w-9 h-9 rounded-full overflow-hidden border border-white/20"
                >
                  {userData?.avatar ? (
                    <img
                      src={userData.avatar}
                      alt="avatar"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-zinc-800 flex items-center justify-center text-sm font-semibold">
                      {userData?.Name?.slice(0, 2).toUpperCase() || "US"}
                    </div>
                  )}
                </button>

                <AnimatePresence>
                  {openProfile && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-3 w-56 rounded-2xl bg-zinc-900 border border-white/10 p-2 shadow-2xl z-50"
                    >
                      <div className="px-3 py-2 border-b border-white/10">
                        <p className="text-sm font-medium truncate">{userData?.Name}</p>
                        <p className="text-xs text-zinc-500 truncate">{userData?.email}</p>
                      </div>

                      <button
                        onClick={() => {
                          setOpenProfile(false);
                          navigate("/pricing");
                        }}
                        className="md:hidden w-full flex items-center gap-2 px-3 py-2 text-xs text-amber-400 hover:bg-white/5 rounded-lg"
                      >
                        <Coins size={14} />
                        <span>{userData?.credit ?? 0} Credits</span>
                      </button>

                      <button
                        onClick={() => {
                          setOpenProfile(false);
                          navigate("/dashboard");
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-zinc-300 hover:bg-white/5 rounded-lg mt-1"
                      >
                        <LayoutDashboard size={15} />
                        <span>Dashboard</span>
                      </button>

                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-white/5 rounded-lg"
                      >
                        <LogOut size={15} />
                        <span>Logout</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setOpenLogin(true)}
              className="px-5 py-2 rounded-full border border-white/25 bg-white/10 backdrop-blur-md text-white text-sm font-medium hover:bg-white hover:text-black transition cursor-pointer"
            >
              Get Started
            </button>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-36 pb-20 px-6 text-center max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/[0.08] border border-white/15 backdrop-blur-md text-xs text-white/85 mb-8"
        >
          <span className="px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-semibold tracking-wider uppercase text-white">
            AI Studio
          </span>
          <span>Create your first website for free</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl sm:text-5xl md:text-6xl font-medium tracking-tight leading-[1.15]"
        >
          Turn Your Ideas Into Websites <br />
          <span className="text-white/90 font-normal">
            Powered by{" "}
            <span className="bg-gradient-to-r from-fuchsia-300 via-pink-300 to-amber-200 bg-clip-text text-transparent font-medium">
              Intelligent AI
            </span>
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mt-6 text-base md:text-lg font-light text-white/75 max-w-xl mx-auto leading-relaxed"
        >
          Describe your vision and watch AI design, structure, and launch your
          responsive website in seconds. No coding required.
        </motion.p>

        <div className="mt-10 flex justify-center">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => (userData ? navigate("/dashboard") : setOpenLogin(true))}
            className="px-8 py-3.5 rounded-full bg-white text-black font-medium text-base hover:bg-white/90 transition shadow-xl cursor-pointer"
          >
            {userData ? "Go to Dashboard" : "Get Started Free"}
          </motion.button>
        </div>
      </section>

      {/* Recent Sites or Highlights */}
      {userData && websites.length > 0 ? (
        <section className="max-w-7xl mx-auto px-6 pb-32">
          <h3 className="text-xl font-medium mb-6 text-white/90">Your Websites</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {websites.slice(0, 3).map((w) => (
              <motion.div
                key={w._id}
                whileHover={{ y: -6 }}
                onClick={() => navigate(`/editor/${w._id}`)}
                className="cursor-pointer rounded-2xl border border-white/15 bg-white/[0.07] backdrop-blur-md overflow-hidden hover:border-white/30 transition"
              >
                <div className="h-40 bg-zinc-950/60 relative overflow-hidden">
                  <iframe
                    srcDoc={w.latestCode}
                    title={w.title}
                    className="w-[140%] h-[140%] scale-[0.72] origin-top-left pointer-events-none bg-white"
                  />
                  <div className="absolute inset-0 bg-black/20" />
                </div>
                <div className="p-4">
                  <h4 className="font-medium text-base truncate">{w.title}</h4>
                  <p className="text-xs text-white/50 mt-1">
                    {new Date(w.updatedAt).toLocaleDateString()}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      ) : (
        <section className="max-w-6xl mx-auto px-6 pb-28">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {highlights.map((h, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="p-6 rounded-2xl bg-white/[0.07] backdrop-blur-md border border-white/15 hover:border-white/25 transition"
              >
                <h3 className="text-lg font-medium mb-2">{h.title}</h3>
                <p className="text-sm font-light text-white/70 leading-relaxed">{h.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t border-white/10 py-8 text-center text-xs text-white/50">
        &copy; {new Date().getFullYear()} GenWeb.ai. All rights reserved.
      </footer>

      <LoginModal isOpen={openLogin} onClose={() => setOpenLogin(false)} />
    </div>
  );
}
