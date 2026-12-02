import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, Clock } from "lucide-react";
import { api, friendlyError } from "@/lib/api.js";
import { useSite } from "@/context/SiteContext.jsx";
import { fmtShort } from "@/lib/dates.js";
import { paragraphs, readMinutes } from "@/lib/blog.js";
import BlogCard from "@/features/blog/BlogCard.jsx";
import {articlePhoto} from '@/features/experience/articlePhotos.js';

export default function BlogPost() {
  const { slug } = useParams();
  const { content } = useSite();
  const [post, setPost] = useState(null);
  const [more, setMore] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    setPost(null); setError("");
    api.post(slug).then(setPost).catch((e) => setError(friendlyError(e)));
    api.blog().then((l) => setMore(l.filter((p) => p.slug !== slug).slice(0, 2))).catch(() => {});
  }, [slug]);
  useEffect(() => { if (post) document.title = `${post.title} | ${content.general.name}`; }, [post, content.general.name]);

  if (error) return <section className="section"><div className="container narrow"><p className="form-error">{error}</p><Link className="under-link" to="/#articulos"><ArrowLeft size={16} /> Volver a las lecturas</Link></div></section>;
  if (!post) return <section className="section"><div className="container narrow"><p className="muted">Cargando…</p></div></section>;
  return (
    <>
      <article className="post-page">
        <div className="container narrow">
          <Link className="under-link" to="/#articulos"><ArrowLeft size={16} /> Volver a las lecturas</Link>
          <div className="post-meta">{post.category && <b>{post.category}</b>}<time>{fmtShort(String(post.published_at).slice(0, 10))}</time><span><Clock size={14} /> {readMinutes(post.body)} min de lectura</span></div>
          <h1>{post.title}</h1>
          {post.excerpt && <p className="post-lead">{post.excerpt}</p>}
        </div>
        <figure className="container post-cover editorial-post-cover"><img src={articlePhoto(post).src} alt={articlePhoto(post).alt} />{articlePhoto(post).source&&<figcaption>Fotografía de archivo · <a href={articlePhoto(post).source} target="_blank" rel="noreferrer">{articlePhoto(post).author} / Pexels</a></figcaption>}</figure>
        <div className="container narrow post-body">
          {paragraphs(post.body).map((p, i) => <p key={i}>{p}</p>)}
          <Link className="under-link" to="/cita">Reservar una evaluación <ArrowUpRight size={16} /></Link>
        </div>
      </article>
      {more.length > 0 && (
        <section className="section more-posts"><div className="container"><h2>Sigue leyendo</h2><div className="post-grid">{more.map((p) => <BlogCard key={p.id} post={p} />)}</div></div></section>
      )}
    </>
  );
}
