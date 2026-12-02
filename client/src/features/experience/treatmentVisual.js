// La selección se basa en el tratamiento, también si se cambia el orden desde el panel.
export function treatmentVisual(service={}){
 const title=(service.title||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 if(/ortodon/.test(title)||service.icon==='Smile')return {id:'orthodontics',caption:'Ortodoncia · alineación y equilibrio'};
 if(/rehabil|implan|protes/.test(title)||service.icon==='Gem')return {id:'restoration',caption:'Rehabilitación · recuperar la función'};
 if(/endodon/.test(title)||service.icon==='HeartPulse')return {id:'endodontics',caption:'Endodoncia · cuidado del interior'};
 if(/pediatr|infant|ninos/.test(title)||service.icon==='Stethoscope'||service.icon==='Baby')return {id:'pediatric',caption:'Odontopediatría · primeras sonrisas'};
 if(/estet|blanque|carilla/.test(title)||service.icon==='Sparkles')return {id:'aesthetic',caption:'Estética · armonía de la sonrisa'};
 return {id:'general',caption:'Odontología general · prevención y cuidado'};
}