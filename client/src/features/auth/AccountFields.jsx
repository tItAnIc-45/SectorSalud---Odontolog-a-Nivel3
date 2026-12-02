import React,{useId,useState} from 'react';
import {Eye,EyeOff} from 'lucide-react';
import {DOCUMENT_TYPES,GENDERS} from '@shared/accounts.js';

export function DocumentFields({form,set,disabled=false,optional=false}) {
  const hint=useId();
  return <div className="identity-fields"><label>Tipo de documento<select name="document_type" value={form.document_type||'dni'} onChange={e=>set('document_type',e.target.value)} disabled={disabled}>{DOCUMENT_TYPES.map(([v,t])=><option key={v} value={v}>{t}</option>)}</select></label><label>Número de documento<input name="document_number" value={form.document_number||''} onChange={e=>set('document_number',e.target.value.toUpperCase())} inputMode={form.document_type==='ce'?'text':'numeric'} autoComplete="off" maxLength={form.document_type==='ce'?20:8} required={!optional} disabled={disabled} aria-describedby={hint}/><small id={hint}>{form.document_type==='ce'?'Tal como aparece en tu carné.':'8 dígitos, sin espacios.'}</small></label></div>;
}
export function PasswordField({label='Contraseña',name='password',value,onChange,autoComplete='current-password',required=true}) {
  const [show,setShow]=useState(false),id=useId();
  return <div className="password-field"><label htmlFor={id}>{label}</label><div><input id={id} name={name} type={show?'text':'password'} autoComplete={autoComplete} value={value} onChange={onChange} required={required} maxLength={72}/><button type="button" aria-label={show?`Ocultar ${label.toLowerCase()}`:`Mostrar ${label.toLowerCase()}`} aria-pressed={show} onClick={()=>setShow(!show)}>{show?<EyeOff size={18}/>:<Eye size={18}/>}</button></div></div>;
}
export function ContactFields({form,set}) {
  return <><label>Correo electrónico<input type="email" name="email" autoComplete="email" maxLength={120} value={form.email} onChange={e=>set('email',e.target.value)} required/></label><div className="account-two-fields"><label>Teléfono<input type="tel" name="phone" inputMode="tel" autoComplete="tel-national" maxLength={18} placeholder="999 999 999" value={form.phone} onChange={e=>set('phone',e.target.value)} required/></label><label>Género<select name="gender" value={form.gender||'unspecified'} onChange={e=>set('gender',e.target.value)}>{GENDERS.map(([v,t])=><option key={v} value={v}>{t}</option>)}</select></label></div></>;
}
