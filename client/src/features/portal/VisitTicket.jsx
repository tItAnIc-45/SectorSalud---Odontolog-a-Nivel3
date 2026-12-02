import React,{useMemo,useEffect} from 'react';
import {Clock3,MapPin,UserRound,Check,Download,CalendarPlus} from 'lucide-react';
import {api} from '@/lib/api.js';
import {USE_BACKEND} from '@/lib/config.js';
import {DAY_NAMES,fromISO,fmtHour} from '@/lib/dates.js';
export default function VisitTicket({appointment:a,next,branch,professional,onDownload,pdfBusy,onReschedule,onCancel}){
 const date=fromISO(a.day),month=date.toLocaleDateString('es-PE',{month:'short'}),ics=useMemo(()=>api.icsUrl(a.id),[a.id]);
 useEffect(()=>()=>{if(ics.startsWith('blob:'))URL.revokeObjectURL(ics);},[ics]);
 return <article className={`visit-ticket ${next?'next-visit':''}`}><header><span>{next?'TU PRÓXIMA VISITA':'EN TU AGENDA'}</span><span className="visit-status"><Check size={13}/>{!USE_BACKEND||branch?.demo?'Cita de muestra':'Confirmada'}</span></header><div className="visit-ticket-body"><time dateTime={a.day}><span>{month}</span><strong>{date.getDate()}</strong><span>{DAY_NAMES[date.getDay()]}</span></time><div><h2>{a.service}</h2><div className="visit-meta"><span><Clock3 size={16}/>{fmtHour(a.slot)} · Perú</span><span><MapPin size={16}/>{branch?.city}</span></div><p>{branch?.address}</p><span className="visit-professional"><UserRound size={15}/>{professional?.name||'Profesional por asignar'}</span></div></div><div className="visit-ticket-actions"><button className="btn btn-gold" disabled={pdfBusy} onClick={()=>onDownload(a)}><Download size={16}/>{pdfBusy?'Preparando…':'Comprobante'}</button><button onClick={()=>onReschedule(a)}>Cambiar horario</button><a href={ics} download aria-label={`Agregar cita de ${a.service} al calendario`}><CalendarPlus size={17}/><span>Calendario</span></a><button className="visit-cancel" onClick={()=>onCancel(a)}>Cancelar cita</button></div></article>;
}
