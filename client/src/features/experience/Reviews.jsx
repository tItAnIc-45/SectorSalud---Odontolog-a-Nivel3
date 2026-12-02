import React,{useState} from 'react';
import {Star,Quote,ArrowLeft,ArrowRight,ArrowUpRight} from 'lucide-react';
import {useSite} from '@/context/SiteContext.jsx';
const examples=[
 {name:'Lucía M.',text:'Me gustó poder elegir la sede y el horario con calma. Tener todos los detalles de la cita en un solo lugar hizo que el proceso se sintiera muy sencillo.',rating:5,topic:'Una reserva sencilla'},
 {name:'Andrés R.',text:'Llegué con varias preguntas y la explicación paso a paso me ayudó a entender cómo sería mi primera visita. Eso me dio tranquilidad.',rating:5,topic:'Una primera visita con calma'},
 {name:'Valeria C.',text:'Poder revisar las opciones de cuidado y conversar antes de decidir es algo que valoro. La atención cercana hace la diferencia.',rating:4,topic:'Sentirse escuchada'}
];
export default function Reviews(){
 const {content}=useSite(),r=content.reviews||{},[selected,setSelected]=useState(0);
 const published=[1,2,3].map(n=>({name:r[`r${n}Name`],text:r[`r${n}Text`],rating:Number(r[`r${n}Rating`]),approved:r[`r${n}Approved`],topic:'Experiencia compartida'})).filter(x=>x.approved&&x.name&&x.text&&x.rating>=1&&x.rating<=5);
 const sample=!published.length,reviews=sample?(r.showExamples===false?[]:examples):published,index=selected%Math.max(1,reviews.length),active=reviews[index];
 if(!active)return null;
 const change=delta=>setSelected((index+delta+reviews.length)%reviews.length);
 const initials=name=>name.trim().split(/\s+/).slice(0,2).map(n=>n[0]).join('');
 const stars=(rating)=><span className="review-stars" aria-label={rating+' de 5 estrellas'+(sample?', valoración de ejemplo':'')}>{[1,2,3,4,5].map(n=><Star key={n} size={17} fill={n<=rating?'currentColor':'none'} aria-hidden="true"/>)}</span>;
 const previews=reviews.map((item,i)=>({...item,i})).filter(item=>item.i!==index);
 return <section className="reviews-section reviews-showcase reviews-editorial" id="opiniones" aria-labelledby="reviews-title"><div className="container">
  <header className="review-heading"><div><span className="eyebrow">{sample?'Reseñas de ejemplo':'Experiencias compartidas'}</span><h2 id="reviews-title">Cada sonrisa,<br/><em>una historia.</em></h2></div><div className="review-heading-note"><span className="review-mini-avatars" aria-hidden="true">{reviews.map((item,i)=><i key={i}>{initials(item.name)}</i>)}</span><p>Los pequeños detalles también<br/>son parte de sentirse bien.</p>{sample&&<span>Personajes y experiencias ficticios.</span>}</div></header>
  <div className={'review-board'+(!previews.length?' review-board-single':'')}>
   <article className="review-feature" aria-live="polite" aria-atomic="true"><div className="review-feature-top">{stars(active.rating)}<span>{sample?'EJEMPLO FICTICIO':'OPINIÓN PUBLICADA'}</span></div><Quote className="review-watermark" size={140} strokeWidth={.8} aria-hidden="true"/><div className="review-feature-copy"><span className="review-topic">{active.topic}</span><blockquote>“{active.text}”</blockquote></div><div className="review-feature-person"><span className="review-avatar" aria-hidden="true">{initials(active.name)}</span><div><strong>{active.name}</strong><span>{sample?'Reseña de muestra':'Experiencia compartida'}</span></div><span className="review-count" aria-hidden="true">0{index+1}<i>/ 0{reviews.length}</i></span></div></article>
   {!!previews.length&&<div className="review-preview-list" aria-label="Más experiencias">{previews.map(item=><button key={item.i} className="review-preview" onClick={()=>setSelected(item.i)} aria-label={'Leer reseña de '+item.name}><span className="review-preview-top"><span className="review-avatar" aria-hidden="true">{initials(item.name)}</span><span><strong>{item.name}</strong><small>{sample?'Ejemplo ficticio':'Opinión publicada'}</small></span><ArrowRight size={19}/></span>{stars(item.rating)}<span className="review-preview-quote">“{item.text}”</span><span className="review-preview-topic">{item.topic}<ArrowUpRight size={15}/></span></button>)}</div>}
  </div>
  {reviews.length>1&&<nav className="review-editorial-nav" aria-label="Elegir una reseña"><span>Una mirada a la experiencia Tu Plus.</span><div className="review-pagination">{reviews.map((item,i)=><button key={i} aria-label={'Ver reseña de '+item.name} aria-pressed={index===i} onClick={()=>setSelected(i)}><span>0{i+1}</span><i/></button>)}</div><div className="review-arrows"><button onClick={()=>change(-1)} aria-label="Reseña anterior"><ArrowLeft size={18}/></button><button onClick={()=>change(1)} aria-label="Reseña siguiente"><ArrowRight size={18}/></button></div></nav>}
 </div></section>;
}
