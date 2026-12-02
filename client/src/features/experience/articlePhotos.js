// Fotografías de archivo, sin pacientes. Licencia: https://www.pexels.com/license/
// Descargadas el 28-11-2026; se conservan las imágenes propias que publique el gestor.
export const articlePhotos = [
  { src:'/img/articulos/cepillo-natural.webp', alt:'Cepillo de bambú sobre un lavabo, junto a un grifo desenfocado.', author:'Castorly Stock', source:'https://www.pexels.com/photo/photo-of-toothbrush-3654597/' },
  { src:'/img/articulos/consultorio-fotografia.webp', alt:'Sillón dental azul y equipo de exploración en un consultorio vacío.', author:'Pavel Danilyuk', source:'https://www.pexels.com/photo/empty-dentist-office-6812461/' },
  { src:'/img/articulos/instrumental-dental.webp', alt:'Detalle de los instrumentos de una unidad dental en sus soportes.', author:'Polina Zimmerman', source:'https://www.pexels.com/photo/close-up-of-dental-instruments-4687361/' }
];
export function articlePhoto(post,index=0){
  const custom=post.image&&!post.image.startsWith('/img/art/')&&!post.image.startsWith('/img/articulos/editorial-');
  if(custom){const known=articlePhotos.find(p=>p.src===post.image);return known||{src:post.image,alt:post.image_alt||''};}
  const key=`${post.image||''} ${post.title||''}`.toLowerCase();
  return articlePhotos[/smile|primera consulta/.test(key)?1:/sparkles|limpieza/.test(key)?2:/shield|cada d[ií]a/.test(key)?0:index%3];
}
export const articleImage=(post,index=0)=>articlePhoto(post,index).src;
