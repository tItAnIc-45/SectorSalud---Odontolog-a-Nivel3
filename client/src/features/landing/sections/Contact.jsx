import React from 'react';
import {Link} from 'react-router-dom';
import {Clock,MapPin,Phone} from 'lucide-react';
import {useLanding} from '@/features/landing/useLanding.js';
export default function Contact({compact=false}){
 const {c,g,tel,waLink,mapQuery}=useLanding();if(!c.contact.visible)return null;
 if(compact)return <section className="home-contact section"><div className="container"><div><span className="eyebrow">HABLEMOS DE TU PRÓXIMA VISITA</span><h2>Un primer paso.<br/><em>Estamos para orientarte.</em></h2><Link className="under-link" to="/contacto">Ver información de contacto</Link></div><div className="home-contact-details"><div><span>Ubicación</span><p>{g.address||'Dirección pendiente de confirmar'}</p></div><div><span>Horario de atención</span><p>{g.hoursText}</p></div>{g.phone&&<a href={`tel:${tel}`}>{g.phone}</a>}</div></div></section>;
 return <section className="contact section" id="contacto"><div className="container">
  <header className="editorial-section-head"><div><span className="eyebrow">{c.contact.eyebrow}</span><h2>{c.contact.title}</h2></div><p>{c.contact.text}</p></header>
  <div className="contact-grid"><div className="contact-info">
   <div className="contact-item"><span><MapPin/></span><div><strong>Ubicación</strong><p>{g.address||'Dirección exacta pendiente de confirmar'}</p></div></div>
   <div className="contact-item"><span><Clock/></span><div><strong>Horario de atención</strong><p>{g.hoursText}</p></div></div>
   <div className="contact-item"><span><Phone/></span><div><strong>Teléfono y WhatsApp</strong><p>{g.phone||g.whatsapp?<>{g.phone&&<a className="plain-link" href={`tel:${tel}`}>{g.phone}</a>}{g.phone&&g.whatsapp&&<br/>}{g.whatsapp&&<a className="plain-link" href={waLink} target="_blank" rel="noreferrer">Escríbenos por WhatsApp</a>}</>:'Datos de contacto pendientes de confirmar'}</p></div></div>
   <Link className="btn btn-dark" to="/cita">Coordinar mi visita</Link>
  </div>{g.address?<div className="map-frame"><iframe title={`Mapa de ${g.name}`} src={`https://www.google.com/maps?q=${mapQuery}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen/><a className="map-label" href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`} target="_blank" rel="noreferrer"><MapPin size={17}/><span><strong>Abrir ubicación</strong><small>{g.address}</small></span></a></div>:<div className="contact-location-pending"><MapPin size={44} strokeWidth={1}/><h3>La ubicación, antes de tu visita.</h3><p>Este espacio mostrará el mapa cuando se confirme la dirección de la clínica.</p><Link className="under-link" to="/primera-visita">Cómo preparar tu primera visita</Link></div>}</div>
 </div></section>;
}
