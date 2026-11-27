import React from "react";
import { CalendarSearch, MailCheck, ScanFace, ClipboardList } from "lucide-react";
import { useLanding } from "@/features/landing/useLanding.js";

const ICONS = [CalendarSearch, MailCheck, ScanFace, ClipboardList];

export default function Process({ bare }) {
  const { c } = useLanding();
  const p = c.process;
  if (!p.visible) return null;
  return (
    <section className="s-section" id="como-funciona">
      <div className="container">
        {!bare && <header className="s-head reveal"><span className="s-eyebrow">{p.eyebrow}</span><h2>{p.title}</h2><p>{p.text}</p></header>}
        <ol className="s-steps">
          {[1, 2, 3, 4].map((i) => { const Icon = ICONS[i - 1]; return (
            <li key={i} className="reveal" style={{ "--d": `${i * 90}ms` }}>
              <span className="s-step-ico"><Icon size={22} /></span>
              <em>{String(i).padStart(2, "0")}</em>
              <h3>{p[`p${i}Title`]}</h3><p>{p[`p${i}Text`]}</p>
            </li>); })}
        </ol>
      </div>
    </section>
  );
}
