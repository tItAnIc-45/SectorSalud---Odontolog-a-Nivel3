import React,{useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowUpRight,Clock3} from 'lucide-react';
import {api,friendlyError} from '@/lib/api.js';
import {readMinutes} from '@/lib/blog.js';
import {articlePhoto} from './articlePhotos.js';
export {articleImage} from './articlePhotos.js';

export default function Journal(){
  const [posts,setPosts]=useState(null),[error,setError]=useState('');
  useEffect(()=>{let live=true;api.blog().then(p=>{if(live)setPosts(p.slice(0,3));}).catch(e=>{if(live)setError(friendlyError(e));});return()=>{live=false;};},[]);
  return <section className="journal-section journal-edition journal-photographic" id="articulos" aria-labelledby="journal-title"><div className="container">
    <div className="journal-masthead"><span>DIARIO TUPLUS</span><span>Cuidado dental, para tu día a día.</span></div>
    <header className="experience-heading"><div><span className="eyebrow">Un espacio para descubrir</span><h2 id="journal-title">Tu sonrisa tiene<br/><em>mucho que contar.</em></h2></div><p>Ideas para cuidarte mejor, entender tu próxima visita y hacer espacio para buenos hábitos.</p></header>
    {error?<p className="form-error">{error}</p>:posts===null?<p role="status">Cargando lecturas…</p>:!posts.length?<p>Estamos preparando nuestras primeras lecturas.</p>:<div className="journal-grid">{posts.map((p,i)=>{const photo=articlePhoto(p,i);return <Link className={'journal-card journal-'+i} key={p.id} to={'/blog/'+p.slug}>
      <div className="journal-image"><img src={photo.src} alt={photo.alt} loading="lazy"/><span className="journal-open" aria-hidden="true"><ArrowUpRight size={23}/></span></div>
      <div className="journal-copy"><div className="journal-card-meta"><span>{p.category||'Cuidado dental'}</span><span><Clock3 size={13}/>{readMinutes(p.body)} min</span></div><h3>{p.title}</h3><p>{p.excerpt}</p><span className="journal-read">Leer artículo <ArrowUpRight size={18}/></span></div>
    </Link>;})}</div>}
    {!!posts?.length&&<div className="journal-colophon"><span>PEQUEÑOS HÁBITOS. GRANDES SONRISAS.</span><span>{posts.some((p,i)=>articlePhoto(p,i).source)?'Fotografías de archivo · Créditos en cada lectura':'Tu Plus · Odontología'}</span></div>}
  </div></section>;
}
