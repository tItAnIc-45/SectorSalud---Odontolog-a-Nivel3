import React,{useEffect,useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowLeft,ArrowRight,ArrowUpRight,GraduationCap,BriefcaseBusiness,BookOpen,X,Pause,Play} from 'lucide-react';
import {useSite} from '@/context/SiteContext.jsx';
import {getProfessionals} from '@shared/experience.js';

export default function TeamSelector(){
  const {content}=useSite(),people=getProfessionals(content.professionals);
  const [selected,setSelected]=useState(1),[opened,setOpened]=useState(null),[paused,setPaused]=useState(false);
  const dialog=useRef(),trigger=useRef(),active=people[selected],profile=opened===null?null:people[opened];
  useEffect(()=>{document.title=`Nuestro equipo | ${content.general.name}`;},[content.general.name]);
  useEffect(()=>{if(profile){dialog.current?.showModal();const old=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=old;};}},[opened]);
  function open(i,e){trigger.current=e.currentTarget;setSelected(i);setOpened(i);}
  function close(){dialog.current?.close();setOpened(null);trigger.current?.focus();}
  return <section className="team-select-page">
    <div className="container team-select-intro"><span className="eyebrow">El equipo</span><h1>Conoce a quien cuidará<br/><em>de tu sonrisa.</em></h1><p>Elige un perfil. Descubre su formación, su experiencia y su manera de acompañarte.</p></div>
    <div className={`team-arena ${paused?'motion-paused':''}`}>
      <div className="team-arena-backdrop" aria-hidden="true"/><div className="arena-ceiling" aria-hidden="true"/><div className="arena-floor" aria-hidden="true"/>
      <div className="arena-topline"><span>SELECCIONA UN PERFIL</span><button className="arena-pause" onClick={()=>setPaused(!paused)} aria-label={paused?'Activar movimiento del equipo':'Pausar movimiento del equipo'}>{paused?<Play size={15}/>:<Pause size={15}/>}</button></div>
      <div className="team-characters" role="group" aria-label="Personajes del equipo" onKeyDown={e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();setSelected((selected+(e.key==='ArrowRight'?1:3))%4);}}}>
        {people.map((p,i)=>{let offset=(i-selected+4)%4;if(offset>1)offset-=4;return <button key={p.id} className={`team-character ${selected===i?'selected':''}`} style={{'--offset':offset,'--distance':Math.abs(offset),'--delay':`${-i*1.7}s`}} aria-label={`${p.name}${p.sample?', personaje de muestra':''}. Abrir ficha`} aria-pressed={selected===i} onFocus={()=>setSelected(i)} onMouseEnter={()=>{}} onClick={e=>open(i,e)}><span className="character-shadow"/><img src={p.image} alt={`Personaje de muestra del equipo, perfil ${i+1}, con uniforme clínico`} draggable="false"/><span className="character-action">Ver perfil <ArrowUpRight size={16}/></span></button>;})}
      </div>
      <div className="arena-profile"><span>{active.sample?'PERSONAJE DE MUESTRA':'PROFESIONAL'}</span><h2>{active.name}</h2><p>{active.specialty}</p></div>
      <div className="arena-controls"><button onClick={()=>setSelected((selected+3)%4)} aria-label="Perfil anterior"><ArrowLeft size={20}/></button><span>0{selected+1}<i>/ 04</i></span><button onClick={()=>setSelected((selected+1)%4)} aria-label="Perfil siguiente"><ArrowRight size={20}/></button></div>
    </div>
    {profile&&<dialog ref={dialog} className="cv-dialog" aria-labelledby="cv-title" onCancel={e=>{e.preventDefault();close();}} onClick={e=>{if(e.target===dialog.current)close();}}><div className="cv-sheet"><button className="cv-close" onClick={close} aria-label="Cerrar ficha profesional"><X size={20}/></button><div className="cv-portrait"><img src={profile.image} alt=""/><span>{profile.sample?'Personaje de muestra':'Equipo Tu Plus'}</span></div><div className="cv-content"><span className="eyebrow">Ficha profesional</span><h2 id="cv-title">{profile.name}</h2><p className="cv-specialty">{profile.specialty}</p><p>{profile.bio||'La presentación de este profesional está pendiente de confirmar.'}</p>
      {[[GraduationCap,'Estudios',profile.studies],[BriefcaseBusiness,'Experiencia',profile.experience],[BookOpen,'Maestrías y formación',profile.masters]].map(([Icon,title,value])=><section className="cv-row" key={title}><Icon size={22}/><div><h3>{title}</h3><p>{value||'Información pendiente de confirmar.'}</p></div></section>)}
      <p className="cv-license">Colegiatura: {profile.license||'pendiente de confirmar'}</p><Link className="btn btn-gold" onClick={close} to={`/cita?profesional=${profile.id}`}>Elegir este perfil</Link>
    </div></div></dialog>}
  </section>;
}
