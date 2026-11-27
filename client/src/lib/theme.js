// Personalización visual: paleta, tipografías, esquinas y tema inicial. Se configura en Panel, Contenido del sitio, Apariencia.
const PRESETS = {
  noche: null, // paleta original (tokens.css)
  bosque: { navy: "#1d3b2f", deep: "#11271f", teal: "#2f6b54", gold: "#e8785a", hi: "#f3a48e", deepGold: "#b0452a", turq: "#7cc4a0", turqDeep: "#3f8f6d", bg: "#f7f5ee", bg2: "#ece8da", cream: "#f2efe2", dkBg: "#0f1f19", dkBg2: "#1d3b2f", dkSurface: "#25493b" },
  vino: { navy: "#3a1a2e", deep: "#240f1c", teal: "#6b2d4f", gold: "#d98ca3", hi: "#efb8c8", deepGold: "#9c3c5c", turq: "#e7a3b8", turqDeep: "#b04d70", bg: "#fbf4f4", bg2: "#f3e6e8", cream: "#f7ecee", dkBg: "#1d0f18", dkBg2: "#3a1a2e", dkSurface: "#4a2339" },
  cielo: { navy: "#123a5e", deep: "#0b2742", teal: "#1d6a96", gold: "#3cc9a8", hi: "#8fe3cf", deepGold: "#0d8a6f", turq: "#5db5f0", turqDeep: "#1a76b8", bg: "#f4f9fb", bg2: "#e5f0f5", cream: "#ecf4f7", dkBg: "#0a2236", dkBg2: "#123a5e", dkSurface: "#1a4a74" }
};
const FONTS = {
  editorial: null,
  clasica: { serif: '"Playfair Display Variable", "Playfair Display", Georgia, serif', sans: '"DM Sans Variable", "DM Sans", system-ui, sans-serif' }
};
const RADIUS = { recto: "0", suave: null, redondo: "24px" };

export function themeCss(t = {}) {
  const p = PRESETS[t.preset], f = FONTS[t.fonts], r = RADIUS[t.radius];
  let css = "";
  if (p) {
    css += `:root{--navy:${p.navy};--deep:${p.deep};--teal:${p.teal};--gold:${p.gold};--gold-hi:${p.hi};--gold-deep:${p.deepGold};--turq:${p.turq};--turq-deep:${p.turqDeep};--ink:${p.navy};--text:${p.navy};--line:${p.navy}1f}`;
    css += `html:not([data-theme="dark"]){--bg:${p.bg};--bg-2:${p.bg2};--cream:${p.cream};--header-bg:${p.bg}f2}`;
    css += `html[data-theme="dark"]{--bg:${p.dkBg};--bg-2:${p.dkBg2};--surface:${p.dkSurface};--header-bg:${p.dkBg}f0;--line:#ffffff22;--text:#f4efe3;--ink:#f4efe3}`;
  }
  if (f) css += `:root{--serif:${f.serif};font-family:${f.sans}}body,button,input,select,textarea{font-family:${f.sans}}`;
  if (r !== null && r !== undefined) css += `.btn,.btn-ghost,.service-card,.s-plan,.s-tips article,.s-steps li,.post-card .post-img,.post-cover img,.s-compare,.panel,.form-card{border-radius:${r}!important}`;
  return css;
}

export function applyTheme(t) {
  let el = document.getElementById("tp-theme");
  if (!el) { el = document.createElement("style"); el.id = "tp-theme"; document.head.appendChild(el); }
  el.textContent = themeCss(t);
}
