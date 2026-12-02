// Las coordenadas sitúan ciudades; las direcciones y responsables son ejemplos ficticios.
export const BRANCHES = [
  { id: 'lima', city: 'Lima', region: 'Costa central', departmentCode: '15', lon: -77.04, lat: -12.05, address: 'Av. Jardines del Pacífico 428 · Miraflores', manager: 'Valeria Ríos', role: 'Coordinadora de sede', email: 'lima@tuplus.test' },
  { id: 'chiclayo', city: 'Chiclayo', region: 'Costa norte', departmentCode: '14', lon: -79.84, lat: -6.77, address: 'Calle Sol de la Alameda 215 · Cercado', manager: 'Mateo Salazar', role: 'Coordinador de sede', email: 'chiclayo@tuplus.test' },
  { id: 'ayacucho', city: 'Ayacucho', region: 'Sierra sur', departmentCode: '05', lon: -74.22, lat: -13.16, address: 'Jr. Los Molles 360 · Huamanga', manager: 'Camila Torres', role: 'Coordinadora de sede', email: 'ayacucho@tuplus.test' },
  { id: 'tingo-maria', city: 'Tingo María', region: 'Selva central', departmentCode: '10', lon: -75.99, lat: -9.30, address: 'Av. Bosque de las Orquídeas 182 · Rupa-Rupa', manager: 'Diego Paredes', role: 'Coordinador de sede', email: 'tingomaria@tuplus.test' }
];
export const STAFF_IDS = ['perfil-1', 'perfil-2', 'perfil-3', 'perfil-4'];
const field = (key, label, value = '', type = 'text') => ({key,label,default:value,type});
export const EXPERIENCE_SECTIONS = [
  {key:'branches',label:'Sedes · mapa de Perú',help:'Las ubicaciones del mapa representan ciudades. Sustituye los datos ficticios antes de publicar información de atención real.',fields:[
    field('demo','Mostrar aviso de datos de demostración',true,'bool'),
    ...BRANCHES.flatMap(b=>[
      field(`${b.id}Address`,`${b.city}: dirección`,b.address),field(`${b.id}Manager`,`${b.city}: responsable`,b.manager),
      field(`${b.id}Role`,`${b.city}: cargo`,b.role),field(`${b.id}Email`,`${b.city}: correo`,b.email)
    ])
  ]},
  {key:'professionals',label:'Equipo · fichas profesionales',help:'Los cuatro personajes son imágenes generadas de muestra. Deja los datos profesionales vacíos hasta contar con información aprobada.',fields:STAFF_IDS.flatMap((id,i)=>[
    field(`${id}Sample`,`Perfil ${i+1}: es un personaje de muestra`,true,'bool'),
    field(`${id}Name`,`Perfil ${i+1}: nombre`),field(`${id}Specialty`,`Perfil ${i+1}: especialidad`),
    field(`${id}Image`,`Perfil ${i+1}: imagen de cuerpo completo`,`/img/equipo/personaje-${i+1}.webp`,'image'),
    field(`${id}Bio`,`Perfil ${i+1}: presentación`,'','textarea'),
    field(`${id}Studies`,`Perfil ${i+1}: estudios`,'','textarea'),field(`${id}Experience`,`Perfil ${i+1}: experiencia`,'','textarea'),
    field(`${id}Masters`,`Perfil ${i+1}: maestrías y formación`,'','textarea'),field(`${id}License`,`Perfil ${i+1}: colegiatura`)
  ])},
  {key:'reviews',label:'Opiniones de pacientes',help:'Los ejemplos se muestran identificados como ficticios hasta publicar reseñas reales con autorización. No se mezclan ejemplos con opiniones reales.',fields:[field('showExamples','Mostrar reseñas de ejemplo mientras no haya opiniones publicadas',true,'bool'),...[1,2,3].flatMap(n=>[
    field(`r${n}Approved`,`Opinión ${n}: autorizada para publicar`,false,'bool'),field(`r${n}Name`,`Opinión ${n}: nombre autorizado`),
    field(`r${n}Text`,`Opinión ${n}: comentario`,'','textarea'),
    {...field(`r${n}Rating`,`Opinión ${n}: calificación`,'','select'),options:[['','Pendiente'],...['1','2','3','4','5'].map(v=>[v,`${v} de 5`])]}
  ])]}
];
export const getBranches = (content = {}) => BRANCHES.map(b=>({...b,address:content[`${b.id}Address`]??b.address,manager:content[`${b.id}Manager`]??b.manager,role:content[`${b.id}Role`]??b.role,email:content[`${b.id}Email`]??b.email,demo:content.demo!==false}));
export const getProfessionals = (content = {}) => STAFF_IDS.map((id,i)=>({id,index:i,name:content[`${id}Name`]||`Perfil ${String(i+1).padStart(2,'0')}`,specialty:content[`${id}Specialty`]||'Especialidad por confirmar',image:content[`${id}Image`]||`/img/equipo/personaje-${i+1}.webp`,sample:content[`${id}Sample`]!==false,bio:content[`${id}Bio`]||'',studies:content[`${id}Studies`]||'',experience:content[`${id}Experience`]||'',masters:content[`${id}Masters`]||'',license:content[`${id}License`]||''}));

// Se comparte entre la API real y la demostración, sin asociar invitados con cuentas existentes.
export function validateGuest(input) {
  const full_name = String(input.full_name||'').trim().replace(/\s+/g,' ');
  const email = String(input.email||'').trim().toLowerCase();
  const phone = String(input.phone||'').replace(/[\s()-]/g,'').replace(/^\+?51/,'');
  if(full_name.length<3||full_name.length>100)throw new Error('Escribe tu nombre completo (entre 3 y 100 caracteres).');
  if(email.length>120||!/^\S+@\S+\.\S+$/.test(email))throw new Error('Escribe un correo válido.');
  if(!/^9\d{8}$/.test(phone))throw new Error('Ingresa un celular peruano de 9 dígitos que empiece con 9.');
  if(input.consent!==true)throw new Error('Acepta el uso de tus datos para gestionar la cita.');
  return {full_name,email,phone};
}
