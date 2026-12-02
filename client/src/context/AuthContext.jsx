import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { Navigate } from "react-router-dom";
import { api } from "@/lib/api.js";
import {accountHome} from '@shared/accounts.js';

const Ctx = createContext({ user: null, loading: true });
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined); // undefined = comprobando sesión

  useEffect(() => {
    api.me().then(u => setUser(u || null)).catch(() => setUser(null));
  }, []);

  const signIn = useCallback(async (data) => { const u = await api.signIn(data); setUser(u); return u; }, []);
  const signUp = useCallback(async (data) => { const u = await api.signUp(data); setUser(u); return u; }, []);
  const signOut = useCallback(async () => { try { await api.signOut(); } finally { setUser(null); } }, []);
  const updateProfile = useCallback(async data => {const u=await api.updateProfile(data);setUser(u);return u;},[]);

  const value = { user: user || null, profile: user || null, loading: user === undefined, signIn, signUp, signOut, updateProfile };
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
  return user.role === "admin" ? children : <Navigate to={accountHome(user)} replace />;
}
export function RequireSpecialist({children}) {
  const {user,loading}=useAuth();
  if(loading)return <div className="screen-msg">Cargando…</div>;
  if(!user)return <Navigate to="/acceso?tipo=especialista" replace/>;
  return user.role==='specialist'?children:<Navigate to={accountHome(user)} replace/>;
}
export function RequirePatient({children}) {
  const {user,loading}=useAuth();
  if(loading)return <div className="screen-msg">Cargando…</div>;
  if(!user)return <Navigate to="/acceso?modo=ingreso" replace/>;
  return user.role==='specialist'?<Navigate to="/especialista" replace/>:children;
}
