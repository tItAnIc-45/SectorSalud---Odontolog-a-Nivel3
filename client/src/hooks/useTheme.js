import { useEffect, useState } from "react";
import { useSite } from "@/context/SiteContext.jsx";

// Tema claro u oscuro. Se guarda en el navegador y se aplica en <html data-theme="...">.
export function useTheme() {
  const { content } = useSite();
  const first = content.theme?.mode === "oscuro" ? "dark" : "light"; // tema que eligió la clínica
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem("tp-theme") || first; } catch { return first; }
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("tp-theme", theme); } catch { /* sin almacenamiento */ }
    return () => { delete document.documentElement.dataset.theme; };
  }, [theme]);
  return [theme, () => setTheme((t) => (t === "dark" ? "light" : "dark"))];
}
