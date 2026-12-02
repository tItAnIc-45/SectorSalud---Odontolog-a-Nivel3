// Personalización visual: paleta, tipografías, esquinas y tema inicial. Se configura en Panel, Contenido del sitio, Apariencia.
const PRESETS = {
  noche: { navy: "#122c3d", deep: "#0a1e2b", teal: "#1d5a6e", gold: "#caa356", hi: "#e9cf95", deepGold: "#775718", turq: "#25c4d2", turqDeep: "#0c8a9b", bg: "#f8f9f7", bg2: "#edf1ef", cream: "#f1f4f1", dkBg: "#0d2230", dkBg2: "#122c3d", dkSurface: "#17374a" },
  // Referencia visual del vídeo: blanco, petróleo y jade, con acentos menta.
  bosque: { navy: "#143f37", deep: "#102d28", teal: "#227568", gold: "#227568", hi: "#b6d9c8", deepGold: "#1f7165", turq: "#8ec5b0", turqDeep: "#1f7165", bg: "#f6f8f6", bg2: "#e7efea", cream: "#eef4f0", ink: "#20332d", soft: "#53685e", muted: "#63786d", line: "#d8e3dc", actionInk: "#ffffff", actionHover: "#195e53", metal: "#b2beb7", dkBg: "#0c201c", dkBg2: "#12392f", dkSurface: "#1b3e35", dkSoft: "#b3c7bd", dkMuted: "#9ab6a8" },
  vino: { navy: "#3a1a2e", deep: "#240f1c", teal: "#6b2d4f", gold: "#d98ca3", hi: "#efb8c8", deepGold: "#9c3c5c", turq: "#e7a3b8", turqDeep: "#b04d70", bg: "#fbf4f4", bg2: "#f3e6e8", cream: "#f7ecee", dkBg: "#1d0f18", dkBg2: "#3a1a2e", dkSurface: "#4a2339" },
  cielo: { navy: "#123a5e", deep: "#0b2742", teal: "#1d6a96", gold: "#3cc9a8", hi: "#8fe3cf", deepGold: "#0d8a6f", turq: "#5db5f0", turqDeep: "#1a76b8", bg: "#f4f9fb", bg2: "#e5f0f5", cream: "#ecf4f7", dkBg: "#0a2236", dkBg2: "#123a5e", dkSurface: "#1a4a74" }
};
const RADIUS = { recto: "0", suave: null, redondo: "24px" };

// También lo usa el PDF para conservar la misma paleta del sitio.
export const getThemePalette = (t = {}) => PRESETS[t.preset] || PRESETS.bosque;

export function themeCss(t = {}) {
  const p = getThemePalette(t), r = RADIUS[t.radius];
  let css = `:root{--navy:${p.navy};--deep:${p.deep};--teal:${p.teal};--gold:${p.gold};--gold-hi:${p.hi};--gold-deep:${p.deepGold};--turq:${p.turq};--turq-deep:${p.turqDeep};--action-bg:${p.gold};--action-ink:${p.actionInk || '#12202d'};--action-hover:${p.actionHover || p.hi};--on-dark-soft:${p.dkSoft || '#c3d1d4'};--clinic-ink:${p.ink || p.navy};--clinic-soft:${p.soft || '#4d6471'};--clinic-metal:${p.metal || p.gold}}`;
  css += `html:not([data-theme="dark"]){--bg:${p.bg};--bg-2:${p.bg2};--surface:#ffffff;--cream:${p.cream};--header-bg:${p.bg}f2;--ink:${p.ink || p.navy};--text:${p.ink || p.navy};--soft:${p.soft || '#4d6471'};--muted:${p.muted || '#657980'};--line:${p.line || `${p.navy}1f`};--accent:${p.deepGold}}`;
  css += `html[data-theme="dark"]{--bg:${p.dkBg};--bg-2:${p.dkBg2};--surface:${p.dkSurface};--cream:${p.dkBg2};--header-bg:${p.dkBg}f0;--line:#ffffff22;--text:#f4f7f5;--ink:#f4f7f5;--soft:${p.dkSoft || '#b7c8cf'};--muted:${p.dkMuted || '#9bb2bd'};--accent:${p.hi}}`;
  if (r !== null && r !== undefined) css += `.btn,.btn-ghost,.service-card,.s-plan,.plan-card,.result-case,.visit-visual,.team-editorial-grid article,.s-tips article,.s-steps li,.post-card .post-img,.post-cover img,.s-compare,.panel,.form-card{border-radius:${r}!important}`;
  return css;
}

export function applyTheme(t) {
  let el = document.getElementById("tp-theme");
  if (!el) { el = document.createElement("style"); el.id = "tp-theme"; document.head.appendChild(el); }
  el.textContent = themeCss(t);
}
