import React from 'react';
import { Link } from 'react-router-dom';
import { useLanding } from '@/features/landing/useLanding.js';
import Illustration from '@/components/Illustration.jsx';
import {Check,ArrowUpRight} from 'lucide-react';
const names=['planes-revision','planes-completo','planes-familiar'];
export default function Plans({bare,compact=false}){
 const {c,ctaTo}=useLanding(); const p=c.plans;if(!p.visible)return null;
 const plans=[1,2,3].map(i=>({name:p[`p${i}Name`],price:p[`p${i}Price`],note:p[`p${i}Note`],items:p[`p${i}Items`].split('|').map(x=>x.trim()).filter(Boolean)}));
 if(bare){
  const included=plans.map(plan=>new Set(plan.items.flatMap(item=>item.toLowerCase()===`todo el plan ${plans[1].name}`.toLowerCase()?plans[1].items:[item])));
  const rows=[...new Set(included.flatMap(items=>[...items]))];
  return <section className="plans-selection plans-gallery section"><div className="container">
   <div className="plans-gallery-intro"><span className="eyebrow">Elige cómo cuidarte</span><a href="#comparar-planes">Ver cada detalle <ArrowUpRight size={17}/></a></div>
   <div className="plan-grid">{plans.map((plan,i)=><article className={`plan-card plan-choice ${i===1?'plan-choice-emphasis':''}`} key={plan.name}>
    <div className="plan-pass-stage" aria-hidden="true"><div className="plan-pass"><span className="plan-pass-brand">TUPLUS <small>ODONTOLOGÍA</small></span><Illustration name={names[i]}/><span className="plan-pass-label">CUIDADO DENTAL <i>0{i+1}</i></span></div></div>
    <header className="plan-choice-head"><span className="plan-sequence">PLAN 0{i+1}</span><h2>{plan.name}</h2></header>
    <p className="plan-price">{plan.price}<span>{plan.note}</span></p>
    <ul>{plan.items.map(item=><li key={item}><Check size={16} aria-hidden="true"/><span>{item}</span></li>)}</ul>
    <Link className={`btn ${i===1?'btn-gold':'btn-dark'}`} to={ctaTo} aria-label={`Consultar plan ${plan.name}`}>Me interesa este plan <ArrowUpRight size={18}/></Link>
   </article>)}</div>
   <div className="plan-comparison" id="comparar-planes"><header className="comparison-intro"><div><span className="eyebrow">CADA DETALLE, CLARO</span><h2>Encuentra tu forma<br/>de cuidarte.</h2></div><p>Revisa el precio y los servicios de cada plan antes de elegir.</p></header>
    <div className="table-scroll" role="region" aria-label="Comparativa de planes" tabIndex={0}><table>
     <caption>Servicios incluidos. Un guion indica que el servicio no está especificado en ese plan.</caption>
     <thead><tr><th scope="col">Tu plan de cuidado</th>{plans.map(plan=><th scope="col" key={plan.name}>{plan.name}<span>{plan.price}</span></th>)}</tr></thead>
     <tbody>{rows.map(item=><tr key={item}><th scope="row">{item}</th>{included.map((items,i)=><td key={i}>{items.has(item)?<span className="plan-included"><Check size={18} aria-hidden="true"/><span className="visually-hidden">Incluido</span></span>:<span aria-label="No especificado">—</span>}</td>)}</tr>)}</tbody>
    </table></div>
   </div>
  </div></section>;
 }
 return <section className="s-section plans-editorial"><div className="container">{!bare&&<header className="s-head"><span className="eyebrow">{p.eyebrow}</span><h2>{p.title}</h2><p>{p.text}</p></header>}<div className="plan-grid">{plans.map((plan,i)=><article className="plan-card" key={i}><Illustration name={names[i]} alt={['Un diente y un espejo de exploración dental.','Un diente protegido por un escudo de cuidado.','Tres dientes bajo un arco protector.'][i]}/><h2>{plan.name}</h2><p className="plan-price">{plan.price}<span>{plan.note}</span></p><ul>{plan.items.map(item=><li key={item}>{item}</li>)}</ul><Link className="btn btn-dark" to={ctaTo}>Consultar {plan.name.toLowerCase()}</Link></article>)}</div>{!compact&&<div className="plan-comparison"><h2>Compara y decide con calma.</h2><p>Los servicios de cada plan, en un solo lugar.</p><div className="table-scroll" role="region" aria-label="Comparativa de planes" tabIndex={0}><table><caption>Alcance y precio de los planes</caption><thead><tr><th scope="col">Plan</th>{plans.map(p=><th scope="col" key={p.name}>{p.name}</th>)}</tr></thead><tbody><tr><th scope="row">Precio</th>{plans.map(p=><td key={p.name}>{p.price}<br/>{p.note}</td>)}</tr><tr><th scope="row">Incluye</th>{plans.map(p=><td key={p.name}><ul>{p.items.map(x=><li key={x}>{x}</li>)}</ul></td>)}</tr></tbody></table></div></div>}</div></section>;
}
