import React,{useEffect,useRef,useState} from 'react';
import {Link,useLocation} from 'react-router-dom';
import {MessageCircle,Send,X,ArrowUpRight,Sparkles,ShieldCheck,Smile,CalendarDays,ChevronRight,RotateCcw,Grid2X2,BookOpen} from 'lucide-react';
import {useSite} from '@/context/SiteContext.jsx';
import {assistantCategories,answerDentalQuestion} from './dentalAssistant.js';
const categoryIcons={daily:Sparkles,treatments:ShieldCheck,kids:Smile,booking:CalendarDays};
export default function ClinicAssistant(){
  const {content}=useSite(),[open,setOpen]=useState(false),[question,setQuestion]=useState(''),[messages,setMessages]=useState([]),[category,setCategory]=useState(null),[showTopics,setShowTopics]=useState(true);
  const input=useRef(),toggle=useRef(),last=useRef(),{pathname}=useLocation();
  useEffect(()=>{if(open&&!matchMedia('(pointer: coarse)').matches)input.current?.focus();},[open]);
  useEffect(()=>{setOpen(false);},[pathname]);
  useEffect(()=>{if(messages.length)last.current?.scrollIntoView({block:'start'});},[messages]);
  function close(){setOpen(false);toggle.current?.focus();}
  function send(value){const q=value.trim().slice(0,500);if(!q)return;setMessages(m=>[...m.slice(-18),{role:'user',text:q},{role:'assistant',...answerDentalQuestion(q,content)}]);setQuestion('');setShowTopics(false);if(!matchMedia('(pointer: coarse)').matches)input.current?.focus();}
  function reset(){setMessages([]);setCategory(null);setShowTopics(true);setQuestion('');}
  const currentCategory=assistantCategories.find(c=>c.id===category);
  return <div className="clinic-assistant">{open&&<section className="assistant-panel assistant-dental" role="dialog" aria-label="Asistente de Tu Plus" onKeyDown={e=>{if(e.key==='Escape')close();}}>
    <header><img src="/img/ilustraciones/colibri-oscuro.svg" alt=""/><div><span className="assistant-brand">TUPLUS · GUÍA DENTAL</span><h2>Conversemos de tu sonrisa.</h2><p>Cuidado dental y ayuda con tu cita.</p></div><button onClick={close} aria-label="Cerrar asistente"><X size={20}/></button></header>
    <div className="assistant-toolbar"><button onClick={()=>{setShowTopics(v=>!v);setCategory(null);}} aria-expanded={showTopics}><Grid2X2 size={14}/>{showTopics?'Ocultar temas':'Explorar temas'}</button><button onClick={reset} disabled={!messages.length} aria-label="Reiniciar conversación"><RotateCcw size={14}/>Empezar de nuevo</button></div>
    <div className="assistant-messages">
      {showTopics&&<section className="assistant-explore" aria-label="Temas de ayuda">{!currentCategory?<><p className="assistant-welcome">Un buen cuidado empieza por resolver tus dudas.</p><div className="assistant-category-grid">{assistantCategories.map(c=>{const Icon=categoryIcons[c.id];return <button key={c.id} onClick={()=>setCategory(c.id)}><Icon size={21}/><strong>{c.label}</strong><span>{c.description}</span><ChevronRight size={15}/></button>;})}</div></>:<><button className="assistant-all-topics" onClick={()=>setCategory(null)}>← Todos los temas</button><h3>{currentCategory.label}</h3><div className="assistant-topic-list">{currentCategory.topics.map(q=><button key={q} onClick={()=>send(q)}>{q}<ArrowUpRight size={15}/></button>)}</div></>}</section>}
      <div role="log" aria-live="polite" aria-relevant="additions">{messages.map((m,i)=><div key={i} ref={i===messages.length-1?last:null} className={'assistant-message '+(m.role==='user'?'from-user':'from-guide')+(m.urgent?' assistant-urgent':'')}>
        {m.role==='assistant'&&<span className="assistant-speaker">GUÍA TUPLUS</span>}{m.title&&<h3>{m.title}</h3>}<p>{m.text}</p>{m.points&&<ul>{m.points.map(point=><li key={point}>{point}</li>)}</ul>}
        {m.source&&<a className="assistant-source" href={m.source.url} target="_blank" rel="noreferrer"><BookOpen size={13}/>Fuente: {m.source.label}<ArrowUpRight size={12}/></a>}
        {m.to&&<Link className="assistant-action" to={m.to} onClick={()=>setOpen(false)}>{m.label}<ArrowUpRight size={15}/></Link>}
        {i===messages.length-1&&m.suggestions&&<div className="assistant-followups" aria-label="Continuar la conversación">{m.suggestions.map(q=><button key={q} onClick={()=>send(q)}>{q}<ChevronRight size={13}/></button>)}</div>}
      </div>)}</div>
    </div>
    <div className="assistant-suggestions">{['Reservar una cita','Ver sedes','Descargar PDF'].map(q=><button key={q} onClick={()=>send(q)}>{q}</button>)}</div>
    <form onSubmit={e=>{e.preventDefault();send(question);}}><input ref={input} value={question} onChange={e=>setQuestion(e.target.value)} placeholder="Escribe tu pregunta…" aria-label="Tu pregunta" maxLength={500}/><button disabled={!question.trim()} aria-label="Enviar pregunta"><Send size={18}/></button></form>
    <p className="assistant-footnote"><ShieldCheck size={13}/>Información general. No realiza diagnósticos.</p>
  </section>}
    <button ref={toggle} className="assistant-toggle" onClick={()=>open?close():setOpen(true)} aria-expanded={open} aria-label={open?'Cerrar asistente':'Abrir asistente de preguntas frecuentes'}>{open?<X size={22}/>:<><MessageCircle size={22}/><span>¿Te ayudamos?</span></>}</button>
  </div>;
}
