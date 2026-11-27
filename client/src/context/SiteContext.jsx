import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api.js";
import { applyTheme } from "@/lib/theme.js";

const Ctx = createContext(null);
export const useSite = () => useContext(Ctx);

// Carga una sola vez los textos, imágenes, tratamientos y horario que edita el administrador.
export function SiteProvider({ children }) {
  const [site, setSite] = useState(null);
  const [error, setError] = useState("");

  const reload = useCallback(() => api.site().then((s) => { setSite(s); setError(""); }).catch((e) => setError(e.message)), []);
  useEffect(() => { reload(); }, [reload]);
  useEffect(() => { if (site) applyTheme(site.content.theme); }, [site]);

  if (error && !site) return <div className="screen-msg" role="alert">{error}</div>;
  if (!site) return <div className="screen-msg">Cargando…</div>;
  return <Ctx.Provider value={{ ...site, reload }}>{children}</Ctx.Provider>;
}
