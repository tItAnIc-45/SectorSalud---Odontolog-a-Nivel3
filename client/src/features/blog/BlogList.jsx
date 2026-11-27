import React, { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { api, friendlyError } from "@/lib/api.js";
import BlogCard from "@/features/blog/BlogCard.jsx";

// Lista de artículos con filtro por categoría y búsqueda. Si pasas "limit" muestra solo los más recientes (para el inicio).
export default function BlogList({ limit, filters = true }) {
  const [posts, setPosts] = useState(null);
  const [error, setError] = useState("");
  const [cat, setCat] = useState("");
  const [q, setQ] = useState("");
  useEffect(() => { api.blog().then(setPosts).catch((e) => setError(friendlyError(e))); }, []);

  const cats = useMemo(() => [...new Set((posts || []).map((p) => p.category).filter(Boolean))], [posts]);
  const shown = useMemo(() => {
    let l = posts || [];
    if (cat) l = l.filter((p) => p.category === cat);
    if (q.trim()) { const t = q.trim().toLowerCase(); l = l.filter((p) => `${p.title} ${p.excerpt}`.toLowerCase().includes(t)); }
    return limit ? l.slice(0, limit) : l;
  }, [posts, cat, q, limit]);

  if (error) return <p className="form-error">{error}</p>;
  if (!posts) return <p className="muted">Cargando artículos…</p>;
  return (
    <>
      {filters && posts.length > 0 && (
        <div className="blog-filters">
          <div className="chips">
            <button className={!cat ? "on" : ""} onClick={() => setCat("")}>Todos</button>
            {cats.map((c) => <button key={c} className={cat === c ? "on" : ""} onClick={() => setCat(c)}>{c}</button>)}
          </div>
          <label className="blog-search"><Search size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar un artículo" aria-label="Buscar un artículo" /></label>
        </div>
      )}
      {shown.length === 0
        ? <p className="muted">{posts.length === 0 ? "Pronto publicaremos nuestros primeros artículos." : "No encontramos artículos con ese filtro."}</p>
        : <div className="post-grid">{shown.map((p) => <BlogCard key={p.id} post={p} />)}</div>}
    </>
  );
}
