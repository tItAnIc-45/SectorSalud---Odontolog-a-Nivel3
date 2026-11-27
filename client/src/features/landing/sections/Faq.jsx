import React from "react";
import { Plus, MessageCircle } from "lucide-react";
import { useLanding } from "@/features/landing/useLanding.js";

export default function Faq({ bare }) {
  const { c, waLink } = useLanding();
  const f = c.faq;
  if (!f.visible) return null;
  const items = [1, 2, 3, 4, 5, 6].map((i) => [f[`q${i}Title`], f[`q${i}Text`]]).filter(([q, a]) => q && a);
  return (
    <section className="s-section" id="preguntas">
      <div className={bare ? "container s-faq bare" : "container s-faq"}>
        {!bare && <div className="reveal">
          <span className="s-eyebrow">{f.eyebrow}</span><h2>{f.title}</h2><p className="s-lead">{f.text}</p>
          {waLink && <a className="btn btn-dark" href={waLink} target="_blank" rel="noreferrer"><MessageCircle size={18} /> Escríbenos</a>}
        </div>}
        <div className="s-acc reveal">
          {items.map(([q, a], i) => <details key={q} open={i === 0}><summary>{q}<Plus size={20} /></summary><p>{a}</p></details>)}
        </div>
      </div>
    </section>
  );
}
