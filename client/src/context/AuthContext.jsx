import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { Navigate } from "react-router-dom";
import { api } from "@/lib/api.js";

const Ctx = createContext({ user: null, loading: true });
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined); // undefined = comprobando sesión

  useEffect(() => {
    api.me().then(setUser).catch(() => setUser(null));
  }, []);

  const signIn = useCallback(async (data) => { const u = await api.signIn(data); setUser(u); return u; }, []);
  const signUp = useCallback(async (data) => { const u = await api.signUp(data); setUser(u); return u; }, []);
  const signOut = useCallback(async () => { try { await api.signOut(); } finally { setUser(null); } }, []);

  const value = { user: user || null, profile: user || null, loading: user === undefined, signIn, signUp, signOut };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="screen-msg">Cargando…</div>;
  return user ? children : <Navigate to="/acceso?modo=ingreso" replace />;
}

export function RequireAdmin({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="screen-msg">Cargando…</div>;
  if (!user) return <Navigate to="/acceso?modo=ingreso" replace />;
  return user.role === "admin" ? children : <Navigate to="/portal" replace />;
}
