import React,{useEffect,useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowUpRight,MapPin,Mail,UserRound,MoveUpRight} from 'lucide-react';
import {useSite} from '@/context/SiteContext.jsx';
import {getBranches} from '@shared/experience.js';
import {DEPARTMENTS,DEPARTMENT_BY_CODE} from './departments.js';

export default function Branches(){
  const {content}=useSite(),branches=getBranches(content.branches);
  const [selected,setSelected]=useState('lima'),[selectedArea,setSelectedArea]=useState('15'),[ready,setReady]=useState(false);
  const host=useRef(),labels=useRef({}),scene=useRef(),chooseAreaRef=useRef();
  const branch=branches.find(b=>b.id===selected),area=DEPARTMENT_BY_CODE.get(selectedArea);
  function chooseArea(code){
    setSelectedArea(code);
    setSelected(branches.find(b=>b.departmentCode===code)?.id||null);
  }
  function chooseBranch(item){setSelected(item.id);setSelectedArea(item.departmentCode);}
  chooseAreaRef.current=chooseArea;

  useEffect(()=>{let cancelled=false;let mounted;
    const observer=new IntersectionObserver(entries=>{if(!entries.some(e=>e.isIntersecting))return;observer.disconnect();import('./peruScene.js').then(({createPeruScene})=>{if(cancelled)return;try{mounted=createPeruScene(host.current,labels.current,selected,selectedArea,code=>chooseAreaRef.current(code));scene.current=mounted;setReady(true);}catch{setReady(false);}}).catch(()=>setReady(false));},{rootMargin:'250px'});
    observer.observe(host.current);return()=>{cancelled=true;observer.disconnect();mounted?.dispose();scene.current=null;};
  },[]);
  useEffect(()=>{scene.current?.select(selected);scene.current?.selectArea(selectedArea);},[selected,selectedArea]);

  return <section className="branches-section" id="sedes" aria-labelledby="sedes-title"><div className="container">
    <header className="experience-heading"><div><span className="eyebrow">Nuestras sedes</span><h2 id="sedes-title">Un mismo cuidado.<br/><em>Distintos destinos.</em></h2></div><p>Explora el mapa por departamentos y encuentra las sedes con información disponible.</p></header>
    <div className="branches-layout"><div className={`peru-stage ${ready?'is-ready':''}`} ref={host}>
      <div className="map-word" aria-hidden="true">PERÚ</div><span className="map-coordinate" aria-hidden="true">UN PAÍS, MÁS SONRISAS</span>
      {!ready&&<div className="map-loading"><MapPin size={32}/><p>Explora nuestras sedes</p><span>Selecciona una zona o elige un departamento.</span></div>}
      {branches.map(b=><button key={b.id} ref={el=>labels.current[b.id]=el} className={`map-pin pin-${b.id} ${selected===b.id?'selected':''}`} onClick={()=>chooseBranch(b)} aria-label={`Ver sede ${b.city}, departamento de ${DEPARTMENT_BY_CODE.get(b.departmentCode)?.name||''}`} aria-pressed={selected===b.id} tabIndex={ready?0:-1}><span className="pin-target"/><span className="pin-label">{b.city}<MoveUpRight size={12}/></span></button>)}
      <span className="map-note">Límites referenciales · sedes aproximadas</span>
    </div><div className="branch-details">
      <div className="department-picker"><label htmlFor="branch-department">Explorar por departamento</label><select id="branch-department" value={selectedArea} onChange={e=>chooseArea(e.target.value)}>{DEPARTMENTS.map(item=><option key={item.code} value={item.code}>{item.name}{item.type==='Provincia constitucional'?' · provincia constitucional':''}</option>)}</select><p>También puedes seleccionar una zona directamente en el mapa.</p></div>
      <div className="branch-options"><span className="eyebrow">Sedes con ficha</span><nav className="branch-tabs" aria-label="Seleccionar una sede">{branches.map(b=><button key={b.id} onClick={()=>chooseBranch(b)} aria-pressed={selected===b.id}>{b.city}</button>)}</nav></div>
      {branch?<article className="branch-card" aria-live="polite" aria-atomic="true"><span className="eyebrow">{area?.name} · {branch.region}</span><h3>{branch.city}<span aria-hidden="true">↗</span></h3>
        <div className="branch-address"><MapPin size={20}/><p>{branch.address}</p></div>
        <div className="branch-manager"><span className="branch-avatar" aria-hidden="true"><UserRound size={28}/></span><div><span>{branch.role}</span><h4>{branch.manager}</h4></div></div>
        <div className="branch-mail"><Mail size={16}/><span>{branch.email}</span></div>
        {branch.demo&&<p className="demo-data-note">Dirección y responsable ficticios para esta demostración.</p>}
        <Link className="experience-link" to={`/cita?sede=${branch.id}`}>Elegir esta sede <ArrowUpRight size={20}/></Link>
      </article>:<article className="branch-card branch-empty" aria-live="polite" aria-atomic="true"><span className="eyebrow">Departamento explorado</span><h3>{area?.name}</h3><div className="branch-empty-message"><MapPin size={22}/><p>Aún no hay una sede de TuPlus con ficha en este departamento. Puedes elegir una de las ciudades con información arriba.</p></div></article>}
    </div></div>
    <p className="map-credit">Límites departamentales de referencia: INEI 2007, vía <a href="https://github.com/juaneladio/peru-geojson" target="_blank" rel="noreferrer">peru-geojson (MPL-2.0)</a>. Para demarcaciones vigentes, consulta el <a href="https://ide.inei.gob.pe/" target="_blank" rel="noreferrer">geoportal del INEI</a>.</p>
  </div></section>;
}
