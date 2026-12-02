import React, {useState} from 'react';
import {useLanding} from '@/features/landing/useLanding.js';

function Comparison({number, before, after, labels, editorial=false}){
 const [pos,setPos]=useState(50);
 const hasPhotos=Boolean(before||after);
 if(editorial)return <article className="result-case result-editorial-case">
  <header className="result-editorial-heading"><span className="eyebrow">{hasPhotos?'ANTES Y DESPUÉS':'ESPACIO DE EJEMPLO'}</span><h2>Caso {String(number).padStart(2,'0')}</h2><p>{hasPhotos?'Desliza el separador para ver ambas imágenes.':'Las fotografías de este caso aún no se han incorporado.'}</p></header>
  <div className="comparison-frame" style={{'--position':`${pos}%`}}>
   {['after','before'].map(side=>{const src=side==='before'?before:after;return <div key={side} className={`comparison-panel ${side}`}>{src&&<img src={src} alt={`${side==='before'?'Antes':'Después'} del caso ${number}`} loading="lazy"/>}<span>{side==='before'?labels.before:labels.after}</span></div>;})}
   {!hasPhotos&&<div className="comparison-empty"><svg viewBox="0 0 64 52" aria-hidden="true"><rect x="3" y="3" width="58" height="46" rx="4"/><circle cx="20" cy="18" r="5"/><path d="m6 44 16-15 12 10 12-15 13 19"/></svg><span>Fotografías pendientes</span></div>}
   <div className="comparison-divider" aria-hidden="true"><span>↔</span></div>
   <input className="comparison-range" type="range" min="0" max="100" value={pos} onChange={e=>setPos(+e.target.value)} aria-label={`Comparar antes y después del caso ${number}`} aria-valuetext={`${pos}% del espacio antes visible`}/>
  </div>
  <footer className="result-editorial-footer"><span>Arrastra para comparar</span><p>{hasPhotos?'Cada caso requiere una evaluación individual.':'Ejemplo vacío · Sin fotos de pacientes'}</p></footer>
 </article>;
 return <article className="result-case">
  <div className="result-heading"><h2>{hasPhotos?'Caso':'Caso de ejemplo'} {String(number).padStart(2,'0')}</h2><span>{hasPhotos?'Antes y después':'Sin fotografías'}</span></div>
  <div className="empty-comparison" style={{'--position':`${pos}%`}}>
   {['after','before'].map(side=>{
    const src=side==='before'?before:after;
    return <div key={side} className={`comparison-side ${side}`}>
     {src?<img src={src} alt={`${side==='before'?'Antes':'Después'} del caso ${number}`} loading="lazy"/>:<><svg viewBox="0 0 80 60" aria-hidden="true"><rect x="4" y="4" width="72" height="52" rx="4"/><circle cx="24" cy="22" r="6"/><path d="m8 51 19-16 15 11 13-20 18 25"/></svg><p>Espacio para fotografía</p></>}
     <span>{side==='before'?labels.before:labels.after}</span>
    </div>;
   })}
   <div className="comparison-divider" aria-hidden="true"><span>↔</span></div>
  </div>
  <label className="comparison-control"><span>Desliza para comparar</span><input type="range" min="0" max="100" value={pos} onChange={e=>setPos(+e.target.value)} aria-label={`Comparar antes y después del caso ${number}`} aria-valuetext={`${pos}% del espacio antes visible`}/></label>
  <p className="case-note">{hasPhotos?'Cada caso es individual. Las imágenes no garantizan resultados.':'Plantilla vacía. No representa un resultado clínico.'}</p>
 </article>;
}
const photo=url=>url&&!['/img/art/antes.svg','/img/art/despues.svg'].includes(url)?url:'';
export default function Results({limit=3,bare=false}){
 const {c}=useLanding();const r=c.results;if(!r.visible)return null;
 return <section className={`s-section ${bare?'results-editorial':''}`}><div className="container">
  {!bare&&<header className="results-intro"><span className="eyebrow">{r.eyebrow}</span><h2>{r.title}</h2><p>{r.text}</p></header>}
  <div className="results-grid">{[1,2,3].slice(0,limit).map(i=><Comparison key={i} number={i} before={photo(r[i===1?'before':`before${i}`])} after={photo(r[i===1?'after':`after${i}`])} labels={{before:r.beforeLabel,after:r.afterLabel}} editorial={bare}/>)}</div>
 </div></section>;
}
