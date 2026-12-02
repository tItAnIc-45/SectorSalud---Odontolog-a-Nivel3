import React, { useEffect } from "react";
import { Link } from 'react-router-dom';
import { useSite } from "@/context/SiteContext.jsx";

// Cabecera de cada página interna. Los textos se editan en Panel, Contenido del sitio, Encabezados de las páginas.
export default function PageHero({ page, eyebrow, title, text, visual = false, children }) {
  const { content } = useSite();
  const p = content.pages || {};
  const e = eyebrow ?? p[`${page}Eyebrow`], t = title ?? p[`${page}Title`], x = text ?? p[`${page}Text`];
  useEffect(() => { document.title = `${t} | ${content.general.name}`; }, [t, content.general.name]);
  return (
    <section className={`page-hero page-hero-${page} ${visual ? 'page-hero-visual' : ''}`}>
      <div className="container">
        <div className="page-hero-copy">
          <nav className="page-location" aria-label="Ubicación de la página"><Link to="/">Inicio</Link><span aria-hidden="true">/</span><span>{e}</span></nav>
          <h1>{t}</h1>
          {visual && x && <p>{x}</p>}
          {visual && <Link className="btn btn-dark" to="/primera-visita">Así será tu primera visita</Link>}
        </div>
        {visual ? <figure className="page-hero-photo"><img src={content.intro.image} alt="Consultorio dental ilustrativo, luminoso y sin personas" fetchPriority="high"/><figcaption>Un espacio para sentirte en calma · Imagen referencial</figcaption></figure> : <div className="page-hero-aside">{x && <p>{x}</p>}{children}</div>}
      </div>
    </section>
  );
}
