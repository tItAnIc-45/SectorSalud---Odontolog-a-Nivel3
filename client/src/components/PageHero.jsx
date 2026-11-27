import React, { useEffect } from "react";
import { useSite } from "@/context/SiteContext.jsx";

// Cabecera de cada página interna. Los textos se editan en Panel, Contenido del sitio, Encabezados de las páginas.
export default function PageHero({ page, eyebrow, title, text }) {
  const { content } = useSite();
  const p = content.pages || {};
  const e = eyebrow ?? p[`${page}Eyebrow`], t = title ?? p[`${page}Title`], x = text ?? p[`${page}Text`];
  useEffect(() => { document.title = `${t} | ${content.general.name}`; }, [t, content.general.name]);
  return (
    <section className="page-hero">
      <div className="container">
        <div className="eyebrow"><span></span> {e}</div>
        <h1>{t}</h1>
        {x && <p>{x}</p>}
      </div>
    </section>
  );
}
