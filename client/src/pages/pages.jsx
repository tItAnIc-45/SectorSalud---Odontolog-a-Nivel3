import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useSite } from "@/context/SiteContext.jsx";
import PrivacyPage from "@/features/experience/PrivacyPage.jsx";
import PageHero from "@/components/PageHero.jsx";
import Hero from "@/features/landing/sections/Hero.jsx";
import Services from "@/features/landing/sections/Services.jsx";
import TeamSelector from "@/features/experience/TeamSelector.jsx";
import Branches from "@/features/experience/Branches.jsx";
import Reviews from "@/features/experience/Reviews.jsx";
import Journal from "@/features/experience/Journal.jsx";
import Process from "@/features/landing/sections/Process.jsx";
import Plans from "@/features/landing/sections/Plans.jsx";
import Tips from "@/features/landing/sections/Tips.jsx";
import Faq from "@/features/landing/sections/Faq.jsx";
import BookingWizard from "@/features/booking/BookingWizard.jsx";

// Páginas públicas. Los artículos conservan su lectura individual desde Inicio.
// 1 Inicio
export function Home() {
  const { content } = useSite();
  useEffect(() => { document.title = `${content.general.name} | ${content.hero.title} ${content.hero.titleEm}`; }, [content]);
  return (
    <>
      <Hero />
      <div id="despues-recorrido" tabIndex={-1}><Branches /></div>
      <Reviews />
      <Journal />
    </>
  );
}
export const Tratamientos = () => (<><PageHero page="tratamientos" /><Services bare /></>); // 3
export const Equipo = () => <TeamSelector />;
export const Planes = () => (<><PageHero page="planes"><a className="under-link" href="#comparar-planes">Comparar los planes</a></PageHero><Plans bare /></>); // 6
export const Visita = () => (<><Process bare /><Tips /></>);                                // 7
export const Preguntas = () => (<><PageHero page="preguntas" /><Faq bare /></>);              // 9
export const Cita = () => <BookingWizard />;
export const Privacidad = () => <PrivacyPage />;
