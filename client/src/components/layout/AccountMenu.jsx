import React,{useEffect,useId,useRef,useState} from 'react';
import {Link,useLocation,useNavigate} from 'react-router-dom';
import {UserRound,LogOut,CalendarDays,LayoutDashboard,ChevronDown} from 'lucide-react';
import {useAuth} from '@/context/AuthContext.jsx';
import {accountHome} from '@shared/accounts.js';

export default function AccountMenu(){
  const {user,signOut}=useAuth(),[open,setOpen]=useState(false),[busy,setBusy]=useState(false),root=useRef(),button=useRef(),id=useId(),location=useLocation(),nav=useNavigate();
  useEffect(()=>{setOpen(false);},[location.pathname,location.hash]);
  useEffect(()=>{const close=e=>{if(!root.current?.contains(e.target))setOpen(false);};document.addEventListener('pointerdown',close);return()=>document.removeEventListener('pointerdown',close);},[]);
  if(!user)return null;
  async function logout(){setBusy(true);try{await signOut();nav('/');}finally{setBusy(false);setOpen(false);}}
  return <div className="account-menu" ref={root} onKeyDown={e=>{if(e.key==='Escape'&&open){e.stopPropagation();setOpen(false);button.current?.focus();}}} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setOpen(false);}}>
    <button className="account-toggle" ref={button} aria-label="Menú de usuario" aria-expanded={open} aria-controls={id} onClick={()=>setOpen(!open)}><UserRound size={21}/><ChevronDown size={12}/></button>
    {open&&<nav id={id} className="account-popover" aria-label="Tu cuenta"><div className="account-popover-heading"><span>{user.role==='specialist'?'Especialista':user.role==='admin'?'Administrador':'Paciente'}</span><strong>{user.full_name}</strong><small>{user.email}</small></div><Link to="/mis-datos"><UserRound size={17}/> Mis datos</Link><Link to={accountHome(user)}>{user.role==='admin'?<LayoutDashboard size={17}/>:<CalendarDays size={17}/>} {user.role==='specialist'?'Mi agenda':user.role==='admin'?'Panel de control':'Mis citas'}</Link><button onClick={logout} disabled={busy}><LogOut size={17}/>{busy?'Cerrando sesión…':'Cerrar sesión'}</button></nav>}
  </div>;
}
