import React, {useState} from 'react';
import {themeCss} from '@/lib/theme.js';
import art from '@/assets/ilustraciones/planes-completo.svg?raw';
import tokens from '@/styles/tokens.css?raw';
import pagesCss from '@/styles/paginas.css?raw';
import manrope from '@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2?url';
import fraunces from '@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2?url';
export default function ThemePreview({theme}){
 const [mobile,setMobile]=useState(false);
 const dark=theme.mode==='oscuro';
 const html=`<!doctype html><html lang="es" class="preview-document" data-theme="${dark?'dark':'light'}"><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>@font-face{font-family:Manrope;src:url(${manrope}) format("woff2");font-weight:400 600}@font-face{font-family:Fraunces;src:url(${fraunces}) format("woff2");font-weight:400 600}${tokens}${pagesCss}${themeCss(theme)}</style></head><body><header><img src="/img/ilustraciones/logo-${dark?'oscuro':'claro'}.svg" alt="TUPLUS"><span>Vista previa</span></header><main><div><h1>Una sonrisa sana cambia todo.</h1><p>Así se verán los colores, las ilustraciones y los botones del sitio.</p><button class="btn btn-gold" tabindex="-1">Agenda tu cita</button></div><div class="theme-art">${art}</div></main></body></html>`;
 return <section className={`theme-preview ${mobile?'mobile':''}`} aria-label="Vista previa de Apariencia"><h3>Prueba antes de guardar</h3><p>Esta vista es local. El sitio conserva su apariencia actual hasta que pulses Guardar cambios.</p><div className="preview-size"><button type="button" aria-pressed={!mobile} onClick={()=>setMobile(false)}>Computadora</button><button type="button" aria-pressed={mobile} onClick={()=>setMobile(true)}>Celular</button></div><iframe title="Vista previa de la apariencia seleccionada" srcDoc={html} sandbox="allow-same-origin"/><p>Identidad tipográfica: Fraunces y Manrope.</p></section>;
}
