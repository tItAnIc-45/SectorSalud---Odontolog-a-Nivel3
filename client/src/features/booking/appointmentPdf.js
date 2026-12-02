// Se genera en el dispositivo. La integración de envío queda para más adelante.
import { PDFDocument, rgb } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import { getThemePalette } from '@/lib/theme.js';

const bird='M15 28C54 53 84 44 112 72c11 11 16 23 14 39 14-18 14-41 29-52 12-10 24-7 34 1l42-7-42 20c-11 31-27 62-65 79l13-28-66 58 31-59C58 121 34 96 26 76c31 18 50 12 72 30C91 76 35 81 15 28Z';
const tooth='M50 24C31 8 8 19 12 43C15 62 21 116 33 126C45 135 40 76 50 76C60 76 55 135 67 126C79 116 85 62 88 43C92 19 69 8 50 24Z';
let fontsPromise;
async function fonts(){return fontsPromise??=(Promise.all(['manrope-400','fraunces-400','manrope-600'].map(async name=>{const r=await fetch(`/fonts/pdf/${name}.ttf`);if(!r.ok)throw new Error('No se pudieron cargar las fuentes del comprobante. Inténtalo otra vez.');return new Uint8Array(await r.arrayBuffer());})).catch(e=>{fontsPromise=null;throw e;}));}
export async function createAppointmentPdf({appointment,patient,branch,professional,clinic,demo,theme}){
 const pdf=await PDFDocument.create();pdf.registerFontkit(fontkit);
 const [m,f,b]=await fonts(),sans=await pdf.embedFont(m,{subset:true}),serif=await pdf.embedFont(f,{subset:true}),medium=await pdf.embedFont(b,{subset:true});
 const p=getThemePalette(theme),color=hex=>rgb(...hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255));
 const dark=color(p.navy),accent=color(p.gold),mint=color(p.hi),ink=color(p.ink||p.navy),muted=color(p.soft||'#53646d'),paper=color(p.cream),line=color(p.line||'#d7dfdc'),white=rgb(1,1,1);
 let page=pdf.addPage([595.28,841.89]),y;
 const text=(s,x,top,size=12,fill=ink,font=sans)=>page.drawText(String(s),{x,y:top,size,color:fill,font});
 const wrap=(s,width,font,size)=>{const lines=[];for(const paragraph of String(s).split('\n')){let row='';for(const word of paragraph.split(/\s+/)){if(font.widthOfTextAtSize(`${row} ${word}`.trim(),size)>width&&row){lines.push(row);row='';}for(const char of (row?' ':'')+word){if(font.widthOfTextAtSize(row+char,size)>width){lines.push(row);row='';}row+=char;}}lines.push(row);}return lines;};
 const paragraph=(s,x,top,width,size=12,fill=ink,font=sans)=>{const rows=wrap(s,width,font,size);rows.forEach((row,i)=>text(row,x,top-i*size*1.4,size,fill,font));return top-rows.length*size*1.4;};
 const rule=(top,x=42,width=511)=>page.drawLine({start:{x,y:top},end:{x:x+width,y:top},color:line,thickness:.7});
 const ensureSpace=height=>{if(y-height>=64)return;page=pdf.addPage([595.28,841.89]);page.drawRectangle({x:0,y:787,width:595.28,height:55,color:dark});text('TUPLUS · TU CITA ODONTOLÓGICA',42,809,12,white,medium);y=750;};
 // Cabecera dental: pieza de porcelana, curvas de sonrisa y colibrí de la marca.
 page.drawRectangle({x:0,y:660,width:595.28,height:182,color:dark});
 page.drawCircle({x:501,y:749,size:107,color:mint,opacity:.08});
 page.drawCircle({x:501,y:749,size:81,borderColor:mint,borderWidth:.6,opacity:.22});
 page.drawSvgPath(tooth,{x:438,y:812,scale:.95,color:mint,opacity:.27});
 page.drawSvgPath(tooth,{x:432,y:818,scale:.95,color:white});
 page.drawSvgPath('M50 24C61 32 70 29 78 25M23 43C27 57 29 74 32 91',{x:432,y:818,scale:.95,borderColor:mint,borderWidth:2.5,opacity:.7});
 page.drawSvgPath('M8 0L8 16M0 8L16 8',{x:534,y:800,scale:1,borderColor:mint,borderWidth:1});
 page.drawSvgPath(bird,{x:39,y:820,scale:.20,color:mint});
 text('TUPLUS',94,797,18,white,medium);text('ODONTOLOGÍA',94,778,12,mint);
 text('Tu próxima sonrisa.',42,735,31,white,serif);
 text('Tu cita odontológica, en un solo lugar.',42,709,13,white);
 text(demo?'COMPROBANTE DE DEMOSTRACIÓN':'COMPROBANTE DE CITA',42,679,12,mint);
 const reference=`TP-${String(appointment.id).padStart(6,'0')}`;
 text('RESERVA',42,638,12,muted);text(reference,42,617,17,dark,medium);
 text('ESTADO',330,638,12,muted);text(demo?'Simulada · sin atención real':'Confirmada',330,617,12,dark);
 // La fecha tiene prioridad visual y la hora permanece separada para leerla de un vistazo.
 page.drawRectangle({x:42,y:479,width:511,height:107,color:paper});
 page.drawRectangle({x:42,y:479,width:3,height:107,color:accent});
 text('FECHA DE TU VISITA',59,563,12,muted);
 const date=new Date(`${appointment.day}T12:00:00-05:00`);
 const dateLabel=date.toLocaleDateString('es-PE',{timeZone:'America/Lima',weekday:'long',day:'numeric',month:'long',year:'numeric'});
 paragraph(dateLabel,59,537,330,20,dark,serif);
 page.drawLine({start:{x:413,y:497},end:{x:413,y:567},color:line,thickness:.7});
 text('HORA',434,563,12,muted);text(appointment.slot,431,530,28,dark,serif);text('Hora de Perú',434,503,12,muted);
 y=453;text('TRATAMIENTO',42,y,12,muted);
 y=paragraph(appointment.service,42,y-25,511,20,dark,serif)-27;
 const professionalName=professional?.name||'Por asignar';
 const professionalNote=professional?.sample?'Perfil de muestra. Asignación por confirmar.':'Preferencia sujeta a confirmación.';
 const leftHeight=45+wrap(branch.address,244,sans,12).length*16.8;
 const rightHeight=30+wrap(professionalName,223,serif,16).length*22.4+wrap(professionalNote,223,sans,12).length*16.8;
 ensureSpace(Math.max(leftHeight,rightHeight)+25);
 rule(y+13);text('SEDE',42,y-10,12,muted);text('PROFESIONAL',330,y-10,12,muted);
 const branchEnd=paragraph(branch.address,42,paragraph(branch.city,42,y-34,244,18,dark,serif)-6,244,12,muted);
 const professionalEnd=paragraph(professionalNote,330,paragraph(professionalName,330,y-34,223,16,dark,serif)-7,223,12,muted);
 y=Math.min(branchEnd,professionalEnd)-24;
 const nameRows=wrap(patient.full_name,475,serif,16).length,emailRows=wrap(patient.email,475,sans,12).length;
 const patientHeight=57+nameRows*22.4+emailRows*16.8+20;
 ensureSpace(patientHeight+17);
 page.drawRectangle({x:42,y:y-patientHeight,width:511,height:patientHeight,color:paper});
 text('DATOS DEL PACIENTE',59,y-23,12,muted);
 const contactY=paragraph(patient.full_name,59,y-49,475,16,dark,serif)-6;
 text(`Celular: +51 ${patient.phone}`,59,contactY,12,ink);
 paragraph(patient.email,59,contactY-20,475,12,ink);
 y-=patientHeight+25;
 const note=demo?'Este comprobante permite revisar tu reserva de muestra. Las sedes y los perfiles son ejemplos; no confirma atención clínica.':'Conserva este comprobante para tu visita. La sede confirmará tu preferencia de profesional. Para cambiar tu cita, comunícate con el equipo de atención.';
 ensureSpace(wrap(note,477,sans,12).length*16.8);
 page.drawSvgPath(tooth,{x:41,y:y+9,scale:.20,borderColor:accent,borderWidth:4});
 paragraph(note,76,y,477,12,muted);
 const pages=pdf.getPages();pages.forEach((sheet,i)=>{page=sheet;rule(46);text(clinic.slice(0,55),42,25,12,dark);text(`${i+1} / ${pages.length}`,519,25,12,muted);});
 pdf.setTitle(`${demo?'Cita de muestra':'Cita'} ${reference} · ${clinic}`);pdf.setAuthor(clinic);pdf.setSubject('Comprobante personal de cita odontológica');
 return new Blob([await pdf.save()],{type:'application/pdf'});
}
export async function downloadAppointmentPdf(data){
 const blob=await createAppointmentPdf(data),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=`tuplus-cita-${data.appointment.day}-${data.appointment.id}.pdf`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
}
