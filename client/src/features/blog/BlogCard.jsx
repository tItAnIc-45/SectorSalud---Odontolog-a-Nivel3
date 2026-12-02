import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { fmtShort } from "@/lib/dates.js";
import {articleImage} from '@/features/experience/articlePhotos.js';

export default function BlogCard({ post }) {
  return (
    <article className="post-card">
      <Link to={`/blog/${post.slug}`} className="post-img" aria-label={post.title}>
        <img src={articleImage(post)} alt="" loading="lazy" />
      </Link>
      <div className="post-meta">{post.category && <b>{post.category}</b>}<time>{fmtShort(String(post.published_at).slice(0, 10))}</time></div>
      <h3><Link to={`/blog/${post.slug}`}>{post.title}</Link></h3>
      <p>{post.excerpt}</p>
      <Link className="under-link" to={`/blog/${post.slug}`}>Leer artículo <ArrowUpRight size={16} /></Link>
    </article>
  );
}
