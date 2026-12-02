import React, {useEffect,useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {useLanding} from '@/features/landing/useLanding.js';
const stops=[
 {label:'Bienvenida',title:'Sígueme. Vamos a conocernos.',text:'Desplázate para entrar al consultorio con nuestro colibrí.'},
 {label:'Consultorio',title:'Un espacio para sentirte en calma.',text:'Avanzamos juntos, a tu ritmo.'},
 {label:'El sillón',title:'Conoce cada detalle, desde otra perspectiva.',text:'Sigue al colibrí alrededor del sillón y el equipo.'}
];
export default function Hero(){
 const {c,ctaTo,ctaLabel}=useLanding();
 const section=useRef(null),stage=useRef(null),host=useRef(null),scene=useRef(null),progress=useRef(0);
 const [step,setStep]=useState(0),[ready,setReady]=useState(false);
 useEffect(()=>{
  let active=true,raf=0;
  const mq=window.matchMedia('(prefers-reduced-motion: reduce)');
  const draw=()=>{
   raf=0;if(!section.current||!stage.current)return;
   const rect=section.current.getBoundingClientRect(),height=stage.current.offsetHeight;
   const top=parseFloat(getComputedStyle(stage.current).top)||0;
   const p=mq.matches?0:Math.min(1,Math.max(0,(top-rect.top)/Math.max(1,rect.height-height)));
   progress.current=p;setStep(p<.18?0:p<.42?1:2);
   stage.current.style.setProperty('--progress',p);
   stage.current.style.setProperty('--copy-opacity',Math.max(0,1-p*4));
   const mobile=stage.current.clientWidth<760;
   stage.current.style.setProperty('--bird-x',Math.sin(p*Math.PI*3)*(mobile?12:35)+'px');
   stage.current.style.setProperty('--bird-y',Math.sin(p*Math.PI*4)*(mobile?-14:-30)+'px');
   stage.current.style.setProperty('--bird-scale',1-p*.18);
   stage.current.style.setProperty('--bird-bank',Math.sin(p*Math.PI*4)*16+'deg');
   const bird=scene.current?.update(p);
   if(bird){
    stage.current.style.setProperty('--guide-left',`${Math.max(50,Math.min(mobile?62:76,bird.x))}%`);
    stage.current.style.setProperty('--guide-top',`${Math.max(mobile?46-Math.min(p/.18,1)*22:24,Math.min(51,bird.y))}%`);
   }
  };
  const scroll=()=>{if(!raf)raf=requestAnimationFrame(draw);};
  const setup=async()=>{
   scene.current?.dispose();scene.current=null;setReady(false);
   if(!mq.matches)try{
    const {createClinicScene}=await import('../clinicScene.js');
    if(!active||mq.matches)return;
    scene.current=createClinicScene(host.current);scene.current.update(progress.current);setReady(true);
   }catch { /* La fotografía conserva la experiencia cuando WebGL no está disponible. */ }
   scroll();
  };
  setup();window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('resize',scroll);mq.addEventListener('change',setup);
  return ()=>{active=false;cancelAnimationFrame(raf);scene.current?.dispose();scene.current=null;window.removeEventListener('scroll',scroll);window.removeEventListener('resize',scroll);mq.removeEventListener('change',setup);};
 },[]);
 return <section className="clinic-tour" ref={section} aria-label="Recorrido del consultorio guiado por el colibrí">
  <div className="clinic-hero" ref={stage}>
   <div className="clinic-scene" aria-hidden="true"><img className="clinic-room" src={c.hero.image} alt="" fetchPriority="high" style={{opacity:ready?0:1}}/><div className="clinic-canvas" ref={host}/><div className="clinic-shade"/></div>
   <div className="container clinic-content" style={{opacity:'var(--copy-opacity,1)',visibility:step===0?'visible':'hidden'}}><span className="eyebrow">{c.hero.eyebrow}</span><h1>{c.hero.title}<br/><em>{c.hero.titleEm}</em></h1><p>{c.hero.text}</p><div className="clinic-actions"><Link className="btn btn-gold" to={ctaTo}>{ctaLabel}</Link><Link className="clinic-link" to="/primera-visita">Tu primera visita</Link></div></div>
   <div className="tour-guide" aria-hidden="true" style={{transform:'translate(var(--bird-x,0px),var(--bird-y,0px)) scale(var(--bird-scale,1)) rotate(var(--bird-bank,0deg))'}}><div className="bird-flight"><img className="bird-wing bird-wing-far" src="/img/colibri-vuelo.webp" alt=""/><img className="bird-body" src="/img/colibri-vuelo.webp" alt=""/><img className="bird-wing bird-wing-near" src="/img/colibri-vuelo.webp" alt=""/></div></div>
   {step>0&&<div className="container tour-bottom"><div className="tour-caption"><h2>{stops[step].title}</h2><p>{stops[step].text}</p></div></div>}
   <small className="scene-disclosure">Consultorio referencial · Recorrido ilustrativo</small><div className="tour-progress" aria-hidden="true"/>
  </div>
 </section>;
}
