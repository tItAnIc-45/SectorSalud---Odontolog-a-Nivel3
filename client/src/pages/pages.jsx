import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useSite } from "@/context/SiteContext.jsx";
import PageHero from "@/components/PageHero.jsx";
import CtaBand from "@/components/CtaBand.jsx";
import PromoModal from "@/features/landing/PromoModal.jsx";
import Hero from "@/features/landing/sections/Hero.jsx";
import About from "@/features/landing/sections/About.jsx";
import Services from "@/features/landing/sections/Services.jsx";
import Feature from "@/features/landing/sections/Feature.jsx";
import Team from "@/features/landing/sections/Team.jsx";
import Results from "@/features/landing/sections/Results.jsx";
import Stats from "@/features/landing/sections/Stats.jsx";
import Process from "@/features/landing/sections/Process.jsx";
import Plans from "@/features/landing/sections/Plans.jsx";
import Tips from "@/features/landing/sections/Tips.jsx";
import Faq from "@/features/landing/sections/Faq.jsx";
import Booking from "@/features/landing/sections/Booking.jsx";
import Contact from "@/features/landing/sections/Contact.jsx";
import BlogList from "@/features/blog/BlogList.jsx";

// Las 12 páginas públicas. Cada una combina bloques de features/landing/sections.
// 1 Inicio
export function Home() {
  const { content } = useSite();
  useEffect(() => { document.title = `${content.general.name} | ${content.hero.title} ${content.hero.titleEm}`; }, [content]);
  return (
    <>
      <PromoModal />
      <Hero />
      <About />
      <Services limit={3} />
      <div className="container more-link"><Link className="under-link" to="/tratamientos">Ver todos los tratamientos <ArrowUpRight size={17} /></Link></div>
      <Feature />
      <Stats />
      <section className="s-section home-blog"><div className="container">
        <header className="s-head reveal"><span className="s-eyebrow">Blog</span><h2>Consejos para tu sonrisa.</h2></header>
        <BlogList limit={3} filters={false} />
        <div className="more-link"><Link className="under-link" to="/blog">Ver todos los artículos <ArrowUpRight size={17} /></Link></div>
      </div></section>
      <CtaBand />
    </>
  );
}
export const Nosotros = () => (<><PageHero page="nosotros" /><About /><Stats /><CtaBand /></>);            // 2
export const Tratamientos = () => (<><PageHero page="tratamientos" /><Services /><CtaBand /></>);        // 3
export const Equipo = () => (<><PageHero page="equipo" /><Team /><CtaBand /></>);                        // 4
export const Resultados = () => (<><PageHero page="resultados" /><Results /><CtaBand /></>);             // 5
export const Planes = () => (<><PageHero page="planes" /><Plans bare /><CtaBand /></>);                  // 6
export const Visita = () => (<><PageHero page="visita" /><Process bare /><Tips bare /><CtaBand /></>);   // 7
export const Blog = () => (<><PageHero page="blog" /><section className="s-section blog-page"><div className="container"><BlogList /></div></section><CtaBand /></>); // 8 (el artículo está en features/blog)
export const Preguntas = () => (<><PageHero page="preguntas" /><Faq bare /><CtaBand /></>);              // 9
export const Contacto = () => (<><PageHero page="contacto" /><Contact /></>);                            // 10
export const Cita = () => (<><PageHero page="cita" /><Booking /></>);                                    // 11
export function Privacidad() {                                                                          // 12
  const { content } = useSite(); const l = content.legal;
  return (
    <>
      <PageHero page="privacidad" />
      <section className="s-section"><div className="container narrow legal">
        {[1, 2, 3, 4].filter((n) => l[`p${n}Title`]).map((n) => <div key={n}><h2>{l[`p${n}Title`]}</h2><p>{l[`p${n}Text`]}</p></div>)}
      </div></section>
    </>
  );
}
