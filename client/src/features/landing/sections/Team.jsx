import React from 'react';
import {Link} from 'react-router-dom';
import Illustration from '@/components/Illustration.jsx';
import {useLanding} from '@/features/landing/useLanding.js';
export default function Team({editorial=false,bare=false}){
 const {c}=useLanding();const t=c.team;if(!t.visible)return null;
 if(editorial)return <section className="team-approach section"><div className="container">
  <div className="team-approach-copy"><span className="eyebrow">{t.eyebrow}</span>{!bare&&<h2>{t.title}</h2>}<p className={bare?'team-statement':''}>{t.text}</p><Link className="btn btn-dark" to="/contacto">{t.linkText}</Link>{bare&&<p className="team-pending">Los nombres y perfiles del equipo están pendientes de confirmar.</p>}</div>
  <div className="team-approach-points"><article><Illustration name="equipo-escucha"/><div><h3>{t.check1}</h3><p>{t.check2}</p></div></article><article><Illustration name="equipo-cuidado"/><div><h3>{t.check3}</h3><Link className="under-link" to="/primera-visita">Conoce el recorrido de tu primera visita</Link></div></article></div>
 </div></section>;
 return <section className="s-section"><div className="container"><header className="team-editorial-head"><span className="eyebrow">{t.eyebrow}</span><h2>{t.title}</h2><p>{t.text}</p></header><div className="team-editorial-grid"><article><Illustration name="equipo-escucha" alt="Dos globos de conversación que representan la escucha."/><h3>{t.check1}</h3><p>{t.check2}</p></article><article><Illustration name="equipo-cuidado" alt="Un corazón junto a una ficha de atención odontológica."/><h3>{t.check3}</h3><Link className="under-link" to="/contacto">{t.linkText}</Link></article></div></div></section>;
}
