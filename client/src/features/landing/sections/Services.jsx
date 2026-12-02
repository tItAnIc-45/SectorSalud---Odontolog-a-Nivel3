import React,{useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowUpRight,ArrowRight} from 'lucide-react';
import {useLanding} from '@/features/landing/useLanding.js';
import {iconFor} from '@/lib/icons.js';
import ToothSculpture from '@/features/experience/ToothSculpture.jsx';
import {treatmentVisual} from '@/features/experience/treatmentVisual.js';

export default function Services({limit,bare=false}){
 const {c,services}=useLanding(),[selected,setSelected]=useState(0),tabs=useRef([]);
 if(!c.servicesHead.visible)return null;
 const list=limit?services.slice(0,limit):services;
 const index=Math.min(selected,Math.max(0,list.length-1)),active=list[index];
 if(!active)return null;
 const selectWithKeys=e=>{let next=index;if(e.key==='ArrowDown'||e.key==='ArrowRight')next=(index+1)%list.length;else if(e.key==='ArrowUp'||e.key==='ArrowLeft')next=(index+list.length-1)%list.length;else if(e.key==='Home')next=0;else if(e.key==='End')next=list.length-1;else return;e.preventDefault();setSelected(next);tabs.current[next]?.focus();};
 const Icon=iconFor(active.icon);
 const visual=treatmentVisual(active);
 return <section className="treatments-studio section" id="servicios"><div className="container">
  {!bare&&<header className="editorial-section-head"><div><span className="eyebrow">{c.servicesHead.eyebrow}</span><h2>{c.servicesHead.title}</h2></div><p>{c.servicesHead.text}</p></header>}
  <div className="treatments-studio-top"><span>EXPLORA TU CUIDADO</span><span>{String(list.length).padStart(2,'0')} tratamientos · una sonrisa</span></div>
  <div className="treatments-atlas">
   <div className="treatment-tabs" role="tablist" aria-label="Explorar tratamientos" aria-orientation="vertical" onKeyDown={selectWithKeys}>{list.map((s,i)=><button role="tab" type="button" key={s.id??s.title} ref={el=>tabs.current[i]=el} id={`treatment-tab-${i}`} aria-selected={index===i} aria-controls="treatment-detail" tabIndex={index===i?0:-1} onClick={()=>setSelected(i)}><span>{String(i+1).padStart(2,'0')}</span><strong>{s.title}</strong><ArrowUpRight size={20}/></button>)}</div>
   <div className="treatment-object"><span className="treatment-watermark" aria-hidden="true">Tu<br/>sonrisa.</span><ToothSculpture selected={visual.id}/><span className="treatment-object-caption">{visual.caption}</span></div>
   <article className="treatment-detail" id="treatment-detail" role="tabpanel" aria-labelledby={`treatment-tab-${index}`} tabIndex={0}>
    <span className="treatment-detail-icon"><Icon size={28} strokeWidth={1.25}/></span><span className="eyebrow">Cuidado a tu medida</span><h2>{active.title}</h2><p>{active.text}</p>
    <div className="treatment-detail-note"><span>El primer paso</span><p>Conocer tu sonrisa y conversar sobre lo que necesitas.</p></div>
    <Link className="btn btn-gold" to={`/cita?tratamiento=${encodeURIComponent(active.title)}`}>Consultar tratamiento <ArrowRight size={17}/></Link>
   </article>
  </div>
 </div></section>;
}
