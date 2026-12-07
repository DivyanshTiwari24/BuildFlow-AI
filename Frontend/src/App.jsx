import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Generate from "./pages/Generate";
import Editor from "./pages/Editor";
import LiveSite from "./pages/LiveSite";
import Pricing from "./pages/Pricing";
import useGetCurrentUser from "./hooks/useGetCurrentUser";

export const serverUrl = (import.meta.env.VITE_API_URL || "http://localhost:3030").replace(/\/+$/, "");

export default function App() {
  const authLoading = useGetCurrentUser();
  const { userData } = useSelector((state) => state.user);
  const protectedPage = (page) =>
    authLoading ? null : userData ? page : <Navigate to="/" replace />;

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route
          path="/dashboard"
          element={protectedPage(<Dashboard />)}
        />
        <Route
          path="/generate"
          element={protectedPage(<Generate />)}
        />
        <Route
          path="/editor/:id"
          element={protectedPage(<Editor />)}
        />
        <Route path="/site/:slug" element={<LiveSite />} />
        <Route path="/pricing" element={<Pricing />} />
      </Routes>
    </BrowserRouter>
  );
}
