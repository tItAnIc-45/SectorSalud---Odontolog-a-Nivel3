import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "@/app/App.jsx";
import { AuthProvider } from "@/context/AuthContext.jsx";
import { SiteProvider } from "@/context/SiteContext.jsx";
import "@fontsource-variable/fraunces/index.css";
import "@fontsource-variable/fraunces/wght-italic.css";
import "@fontsource-variable/manrope/index.css";
import "@fontsource-variable/playfair-display/index.css";
import "@fontsource-variable/dm-sans/index.css";
import "./styles/index.css";

// Si una foto externa no carga (sin internet o enlace roto), se muestra una ilustración local en su lugar.
window.addEventListener("error", (e) => {
  const el = e.target;
  if (el?.tagName === "IMG" && !el.dataset.fb) { el.dataset.fb = "1"; el.src = "/img/art/sparkles.svg"; }
}, true);

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <SiteProvider><AuthProvider><App /></AuthProvider></SiteProvider>
    </BrowserRouter>
  </React.StrictMode>
);
