import React,{useEffect,useRef,useState} from 'react';
import {Link,Navigate,useNavigate,useSearchParams} from 'react-router-dom';
import {ArrowLeft,ArrowUpRight,CalendarDays,ShieldCheck,Stethoscope,UserRound} from 'lucide-react';
import Brand from '@/components/layout/Brand.jsx';
import {useAuth} from '@/context/AuthContext.jsx';
import {friendlyError} from '@/lib/api.js';
import {USE_BACKEND} from '@/lib/config.js';
import {demoAccounts} from '@/lib/mockApi.js';
import {useTheme} from '@/hooks/useTheme.js';
import AccessToothArtwork from '@/features/experience/AccessToothArtwork.jsx';
import {accountHome,documentFields,registrationFields} from '@shared/accounts.js';
import {DocumentFields,PasswordField,ContactFields} from './AccountFields.jsx';

export default function AuthPage(){
  const {user,loading,signIn,signUp}=useAuth();useTheme();
  const nav=useNavigate(),[params,setParams]=useSearchParams(),specialist=params.get('tipo')==='especialista';
  const register=!specialist&&params.get('modo')!=='ingreso';
  const [form,setForm]=useState({full_name:'',document_type:'dni',document_number:'',email:'',phone:'',gender:'unspecified',password:'',consent:false});
  const [error,setError]=useState(''),[busy,setBusy]=useState(false),tabs=useRef([]);
  const set=(key,value)=>setForm(f=>({...f,[key]:value}));
  useEffect(()=>{document.title=specialist?'Acceso de especialistas | Tu Plus':register?'Registrarme | Tu Plus':'Iniciar sesión | Tu Plus';},[specialist,register]);
  if(!loading&&user)return <Navigate to={register&&user.role==='patient'?'/':accountHome(user)} replace/>;
  function changeAudience(isSpecialist){setParams(isSpecialist?{tipo:'especialista'}:{modo:'registro'});setError('');set('password','');}
  function changeMode(){setParams({modo:register?'ingreso':'registro'});setError('');set('password','');}
  async function submit(e){
    e.preventDefault();setError('');
    try{
      if(register)registrationFields(form);
      else if(specialist)documentFields(form);
      if(!form.password)throw new Error('Escribe tu contraseña.');
    }catch(e){setError(e.message);return;}
    setBusy(true);
    try{
      const u=register?await signUp(form):await signIn(specialist?{audience:'specialist',document_type:form.document_type,document_number:form.document_number,password:form.password}:{email:form.email,password:form.password});
      nav(register?'/':accountHome(u),{replace:true});
    }catch(e){setError(friendlyError(e));}finally{setBusy(false);}
  }
  async function demo(account){setBusy(true);setError('');try{const u=await signIn(account);nav(accountHome(u));}catch(e){setError(friendlyError(e));setBusy(false);}}
  return <div className={`auth-page patient-access account-access ${specialist?'specialist-access':''}`}>
    <aside className="auth-aside"><Brand light/><div className="access-story"><span className="eyebrow">{specialist?'Espacio del especialista':'Tu espacio de cuidado'}</span><h1>{specialist?<>Cada visita,<br/><em>bien organizada.</em></>:<>Tu sonrisa,<br/><em>en buenas manos.</em></>}</h1><p>{specialist?'Tu agenda, tus próximas atenciones y la información que necesitas para preparar cada visita.':'Crea tu cuenta y encuentra tus próximas citas, tus datos y tus comprobantes en un solo lugar.'}</p><AccessToothArtwork/><div className="access-benefits"><span><CalendarDays size={17}/>{specialist?'Tu agenda':'Tus citas'}</span><span><UserRound size={17}/> Tus datos</span><span><ShieldCheck size={17}/> Acceso personal</span></div></div><Link className="text-link" to="/"><ArrowLeft size={15}/> Volver al inicio</Link></aside>
    <main className="auth-main"><div className="auth-card">
      <Link className="access-mobile-back" to="/"><ArrowLeft size={15}/> Volver al inicio</Link>
      <div className="audience-tabs" role="tablist" aria-label="Tipo de acceso">{[[false,'Paciente',UserRound],[true,'Especialista',Stethoscope]].map(([isSpecialist,label,Icon],i)=><button key={label} ref={el=>tabs.current[i]=el} id={`audience-${i}`} role="tab" aria-selected={specialist===isSpecialist} aria-controls="access-panel" tabIndex={specialist===isSpecialist?0:-1} disabled={busy} onClick={()=>changeAudience(isSpecialist)} onKeyDown={e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const n=e.key==='Home'?0:e.key==='End'?1:1-i;changeAudience(n===1);tabs.current[n]?.focus();}}}><Icon size={19}/>{label}</button>)}</div>
      <section id="access-panel" role="tabpanel" aria-labelledby={`audience-${specialist?1:0}`}>
        <span className="eyebrow">{specialist?'ACCESO PROFESIONAL':register?'BIENVENIDO A TUPLUS':'TU CUENTA'}</span><h2>{specialist?'Tu jornada comienza aquí.':register?'Crea tu cuenta.':'Qué bueno verte.'}</h2><p className="access-intro">{specialist?'Ingresa con el documento y la contraseña de tu cuenta habilitada.':register?'Regístrate una vez. Gestiona tus visitas cuando lo necesites.':'Ingresa con tu correo y contraseña para continuar.'}</p>
        <form className="account-form" onSubmit={submit} noValidate>
          <fieldset disabled={busy}>
            {register&&<label>Nombres completos<input name="full_name" autoComplete="name" value={form.full_name} onChange={e=>set('full_name',e.target.value)} maxLength={100} required/></label>}
            {(register||specialist)&&<DocumentFields form={form} set={set}/>}
            {!register&&!specialist&&<label>Correo electrónico<input name="email" type="email" autoComplete="username" value={form.email} onChange={e=>set('email',e.target.value)} maxLength={120} required/></label>}
            <PasswordField value={form.password} onChange={e=>set('password',e.target.value)} autoComplete={register?'new-password':'current-password'}/>
            {register&&<><small className="password-help">Usa al menos 8 caracteres. Puedes combinar palabras, números y símbolos.</small><ContactFields form={form} set={set}/><label className="check"><input name="consent" type="checkbox" checked={form.consent} onChange={e=>set('consent',e.target.checked)}/><span>Acepto el uso de mis datos para gestionar mi cuenta y mis citas. <Link to="/privacidad" target="_blank" rel="noreferrer">Leer privacidad</Link>.</span></label></>}
          </fieldset>
          {error&&<p className="form-error" role="alert">{error}</p>}
          <button className="btn btn-gold form-submit" disabled={busy||loading}>{busy?'Un momento…':register?'Registrarme':'Iniciar sesión'} <ArrowUpRight size={17}/></button>
        </form>
        {!specialist?<p className="access-switch">{register?'Si ya tienes cuenta,':'¿Aún no tienes cuenta?'} <button type="button" onClick={changeMode} disabled={busy}>{register?'INICIA SESIÓN':'REGÍSTRATE'}</button></p>:<p className="specialist-access-note"><ShieldCheck size={18}/>Tu acceso lo habilita la administración de la clínica.</p>}
        {!USE_BACKEND&&<details className="access-demo"><summary>Probar con una cuenta de muestra</summary><div>{demoAccounts.filter(a=>specialist?a.label==='Especialista':a.label!=='Especialista').map(a=><button type="button" key={a.label} disabled={busy} onClick={()=>demo(a)}>{a.label}</button>)}</div><p>Usa datos ficticios en esta demostración.{specialist?' DNI: 90000007 · Contraseña: demo1234':''}</p></details>}
      </section>
    </div></main>
  </div>;
}
