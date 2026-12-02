import { useSite } from "@/context/SiteContext.jsx";
import { useAuth } from "@/context/AuthContext.jsx";

// Orden de las secciones numeradas. Si una está oculta desde el panel, la numeración se corre sola.
// [clave de numeración, clave del contenido que la oculta o null si siempre se muestra]
const NUMBERED = [
  ["hero", null],
  ["intro", "intro"],
  ["services", "servicesHead"],
  ["feature", "feature"],
  ["results", "results"],
  ["stats", "stats"],
  ["process", "process"],
  ["team", "team"],
  ["plans", "plans"],
  ["tips", "tips"],
  ["faq", "faq"],
  ["appointment", "appointment"],
  ["contact", "contact"]
];

export function sectionNumbers(content, order = NUMBERED) {
  let n = 1;
  return Object.fromEntries(order.map(([key, contentKey]) => [key, !contentKey || content[contentKey].visible ? n++ : 0]));
}

// Datos que casi todas las secciones de la página de inicio necesitan.
export function useLanding() {
  const { content: c, services, schedule } = useSite();
  const { user } = useAuth();
  const g = c.general;
  const tel = g.phone.replace(/\s/g, "");
  const waLink = g.whatsapp
    ? `https://wa.me/${g.whatsapp}?text=${encodeURIComponent(`Hola, quisiera información sobre una cita en ${g.name}.`)}`
    : "";
  return {
    c, g, services, schedule, user, tel, waLink,
    isAdmin: user?.role === "admin",
    ctaTo: user ? "/cita" : "/acceso?modo=registro",
    ctaLabel: user ? "Agendar cita" : "Registrarme",
    mapQuery: encodeURIComponent(g.address ? `${g.address}, ${g.city}` : g.mapQuery),
    num: sectionNumbers(c)
  };
}
