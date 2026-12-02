import React, {useState} from 'react';
import {Link} from 'react-router-dom';
import Illustration from '@/components/Illustration.jsx';
import {useLanding} from '@/features/landing/useLanding.js';
const art=['visita-reserva','visita-confirmacion','visita-evaluacion','visita-seguimiento'];
export default function Process({bare}){
 const {c,ctaTo}=useLanding(); const [active,setActive]=useState(0); const p=c.process;
 React.useEffect(()=>{if(bare)document.title=`${c.pages.visitaTitle} | ${c.general.name}`;},[bare,c.pages.visitaTitle,c.general.name]);
 if(!p.visible)return null;
 if(bare)return <section className="visit-editorial section"><div className="container">
  <div className="visit-editorial-copy"><nav className="page-location" aria-label="Ubicación de la página"><Link to="/">Inicio</Link><span aria-hidden="true">/</span><span>{c.pages.visitaEyebrow}</span></nav><h1>{c.pages.visitaTitle}</h1><p className="visit-welcome">{c.pages.visitaText}</p>
   <ol className="visit-steps">{[1,2,3,4].map(i=><li key={i}><button onClick={()=>setActive(i-1)} aria-expanded={active===i-1} aria-controls={`visit-step-${i}`}><span>{String(i).padStart(2,'0')}</span>{p[`p${i}Title`]}<span className="step-state" aria-hidden="true">{active===i-1?'−':'+'}</span></button><div id={`visit-step-${i}`} hidden={active!==i-1}><p>{p[`p${i}Text`]}</p></div></li>)}</ol>
   <Link className="btn btn-dark" to={ctaTo}>Reservar mi primera visita</Link>
  </div>
  <figure className="visit-editorial-photo"><img src={c.hero.image} alt="Sillón dental en un consultorio ilustrativo y luminoso" fetchPriority="high"/><figcaption>Imagen referencial del consultorio</figcaption><div className="visit-step-card"><Illustration name={art[active]}/><div><span>Paso {active+1} de 4</span><h2>{p[`p${active+1}Title`]}</h2></div></div></figure>
 </div></section>;
 return <section className="s-section visit-section"><div className="container">{!bare&&<header className="s-head"><span className="eyebrow">{p.eyebrow}</span><h2>{p.title}</h2></header>}<div className="visit-layout"><div><span className="eyebrow">TE ACOMPAÑAMOS PASO A PASO</span><h2>Tu primera visita,<br/><em>sin sorpresas.</em></h2><ol className="visit-steps">{[1,2,3,4].map((i)=><li key={i}><button onClick={()=>setActive(i-1)} aria-expanded={active===i-1} aria-controls={`visit-step-${i}`}><span>{String(i).padStart(2,'0')}</span>{p[`p${i}Title`]}</button><div id={`visit-step-${i}`} hidden={active!==i-1}><p>{p[`p${i}Text`]}</p></div></li>)}</ol><Link className="btn btn-gold" to={ctaTo}>Reservar mi primera visita</Link></div><div className="visit-visual"><Illustration name={art[active]} alt={['Un calendario con una fecha marcada.','Un sobre con una confirmación.','Un sillón dental y su lámpara.','Una ficha con los pasos del plan de atención.'][active]}/><p>Paso {active+1} de 4</p><h3>{p[`p${active+1}Title`]}</h3><div className="visit-progress" aria-hidden="true">{art.map((a,i)=><i key={a} className={i===active?'on':''}/>)}</div></div></div></div></section>;
}
