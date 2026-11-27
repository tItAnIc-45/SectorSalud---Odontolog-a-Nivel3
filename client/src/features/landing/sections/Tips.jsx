import React from "react";
import { Brush, MoonStar, CalendarCheck, GlassWater } from "lucide-react";
import { useLanding } from "@/features/landing/useLanding.js";

const ICONS = [Brush, MoonStar, CalendarCheck, GlassWater];

export default function Tips({ bare }) {
  const { c } = useLanding();
  const t = c.tips;
  if (!t.visible) return null;
  return (
    <section className="s-section s-alt">
      <div className="container">
        {!bare && <header className="s-head reveal"><span className="s-eyebrow">{t.eyebrow}</span><h2>{t.title}</h2><p>{t.text}</p></header>}
        <div className="s-tips">
          {[1, 2, 3, 4].map((i) => { const Icon = ICONS[i - 1]; return (
            <article key={i} className="reveal" style={{ "--d": `${i * 70}ms` }}><Icon size={26} /><h3>{t[`t${i}Title`]}</h3><p>{t[`t${i}Text`]}</p></article>); })}
        </div>
      </div>
    </section>
  );
}
