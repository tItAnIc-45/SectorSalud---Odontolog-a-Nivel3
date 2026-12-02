import React from 'react';
import { Link } from 'react-router-dom';
import { useLanding } from '@/features/landing/useLanding.js';
export default function About({compact=false}){
 const {c}=useLanding(); const p=c.intro; if(!p.visible)return null;
 if(compact)return <section className="about-manifesto section"><div className="container"><span className="eyebrow">{p.eyebrow}</span><div><h2>{p.lead}</h2><p>{p.text}</p><Link className="under-link" to="/nosotros">Conoce nuestro enfoque</Link></div></div></section>;
 return <section className="about-philosophy section" id="nosotros"><div className="container">
  <div className="about-philosophy-title"><span className="eyebrow">{p.eyebrow}</span><h2>{p.title}</h2></div>
  <div className="about-philosophy-story"><p className="about-lead">{p.lead}</p><p>{p.text}</p><Link className="under-link" to="/equipo">{p.linkText}</Link></div>
  <dl className="about-principles">{[1,2,3].map(i=><div key={i}><dt>{p[`v${i}Title`]}</dt><dd>{p[`v${i}Text`]}</dd></div>)}</dl>
 </div></section>;
}
