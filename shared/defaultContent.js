// Contenido por defecto del sitio y definición de qué se puede editar en el panel.
// Lo usan el servidor (para validar y guardar) y el panel (para armar los formularios).
// Para agregar un campo editable nuevo, solo añádelo aquí.

import { EXPERIENCE_SECTIONS } from './experience.js';
const UNSPLASH = (id, w = 1200) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=85`;

// Genera pares título/texto numerados (p1Title, p1Text, p2Title...) para listas de tarjetas.
const pairs = (prefix, label, items) => items.flatMap(([title, text], i) => [
  { key: `${prefix}${i + 1}Title`, label: `${label} ${i + 1}: título`, type: "text", default: title },
  { key: `${prefix}${i + 1}Text`, label: `${label} ${i + 1}: texto`, type: "textarea", default: text }
]);
const vis = { key: "visible", label: "Mostrar esta sección", type: "bool", default: true };

// type: text | textarea | image | url | bool
export const SECTIONS = [
  ...EXPERIENCE_SECTIONS,
  {
    key: "general",
    label: "Datos de la clínica",
    help: "Nombre, contacto, horario y redes. Se muestran en toda la página.",
    fields: [
      { key: "name", label: "Nombre de la clínica", type: "text", default: "Tu Plus Odontología" },
      { key: "logo", label: "Logo", type: "image", default: "/img/ilustraciones/logo-claro.svg" },
      { key: "city", label: "Ciudad", type: "text", default: "Lima, Perú" },
      { key: "address", label: "Dirección exacta", type: "text", default: "" },
      { key: "phone", label: "Teléfono", type: "text", default: "" },
      { key: "whatsapp", label: "WhatsApp (solo números con código de país, ej. 51999999999)", type: "text", default: "" },
      { key: "hoursText", label: "Horario de atención (texto)", type: "text", default: "Lun a Vie 9:00–13:00 y 15:00–19:00 · Sáb 9:00–13:00" },
      { key: "topbarText", label: "Texto de la barra superior", type: "text", default: "Atención con cita previa" },
      { key: "instagram", label: "Instagram (enlace completo)", type: "url", default: "" },
      { key: "facebook", label: "Facebook (enlace completo)", type: "url", default: "" },
      { key: "mapQuery", label: "Búsqueda del mapa (si no hay dirección)", type: "text", default: "clinica odontologica Lima Peru" },
      { key: "footerText", label: "Frase del pie de página", type: "text", default: "Una sonrisa sana cambia todo." }
    ]
  },
  {
    key: "promo",
    label: "Ventana de promoción",
    help: "La ventana que aparece al entrar a la página.",
    fields: [
      { key: "visible", label: "Mostrar la ventana", type: "bool", default: true },
      { key: "label", label: "Etiqueta", type: "text", default: "PROMOCIÓN ESPECIAL" },
      { key: "title", label: "Título", type: "text", default: "¡Tu sonrisa merece" },
      { key: "titleEm", label: "Palabra destacada del título", type: "text", default: "brillar!" },
      { key: "text", label: "Texto", type: "textarea", default: "Agenda tu evaluación odontológica y descubre nuestros tratamientos para una sonrisa saludable." },
      { key: "buttonText", label: "Texto del botón", type: "text", default: "Agenda tu cita" },
      { key: "note", label: "Frase final", type: "text", default: "Tu sonrisa, nuestra prioridad." },
      { key: "image", label: "Imagen de la paciente", type: "image", default: "/img/promo-chica.jpg" },
      { key: "bird", label: "Colibrí animado", type: "image", default: "/img/colibri-aleteando.gif" }
    ]
  },
  {
    key: "hero",
    label: "Portada (inicio)",
    help: "Lo primero que ve la persona al abrir la página.",
    fields: [
      { key: "eyebrow", label: "Frase pequeña superior", type: "text", default: "CUIDAMOS DE TU SONRISA" },
      { key: "title", label: "Título", type: "text", default: "Una sonrisa sana" },
      { key: "titleEm", label: "Parte destacada del título", type: "text", default: "cambia todo." },
      { key: "text", label: "Texto", type: "textarea", default: "En Tu Plus Odontología combinamos atención cercana, tecnología y cuidado profesional para acompañarte en cada sonrisa." },
      { key: "buttonText", label: "Texto del botón", type: "text", default: "Agenda tu cita" },
      { key: "linkText", label: "Texto del enlace", type: "text", default: "Conoce nuestros tratamientos" },
      { key: "image", label: "Imagen principal", type: "image", default: "/img/consultorio-referencial.webp" },
      { key: "noteTitle", label: "Tarjeta flotante: título", type: "text", default: "Cuidado integral" },
      { key: "noteText", label: "Tarjeta flotante: texto", type: "text", default: "Para cada etapa de tu vida" },
      { key: "proofTitle", label: "Sello: título", type: "text", default: "Tu sonrisa, nuestra prioridad" },
      { key: "proofText", label: "Sello: texto", type: "text", default: "Atención humana y profesional" },
      { key: "bandLeft", label: "Franja inferior: izquierda", type: "text", default: "SONRISAS QUE INSPIRAN CONFIANZA" },
      { key: "bandRight", label: "Franja inferior: derecha", type: "text", default: "BIENVENIDOS A TU PLUS" }
    ]
  },
  {
    key: "intro",
    label: "Nosotros",
    help: "Sección de presentación de la clínica.",
    fields: [
      { key: "visible", label: "Mostrar esta sección", type: "bool", default: true },
      { key: "eyebrow", label: "Frase pequeña superior", type: "text", default: "MÁS QUE UNA SONRISA" },
      { key: "title", label: "Título", type: "text", default: "Tu bienestar comienza con una buena experiencia." },
      { key: "lead", label: "Frase destacada", type: "text", default: "Creemos que ir al dentista debe sentirse sencillo, seguro y cercano." },
      { key: "text", label: "Texto", type: "textarea", default: "Por eso cuidamos cada detalle: desde la primera consulta hasta el seguimiento de tu tratamiento. Nuestro objetivo es que te sientas acompañado y tengas la información necesaria para cuidar tu salud bucal." },
      { key: "linkText", label: "Texto del enlace", type: "text", default: "Conoce nuestro enfoque" },
      { key: "image", label: "Imagen", type: "image", default: "/img/consultorio-referencial.webp" },
      { key: "caption", label: "Texto sobre la imagen", type: "text", default: "Un espacio pensado para ti" },
      { key: "v1Title", label: "Valor 1: título", type: "text", default: "Confianza" },
      { key: "v1Text", label: "Valor 1: texto", type: "text", default: "Información clara" },
      { key: "v2Title", label: "Valor 2: título", type: "text", default: "Cuidado" },
      { key: "v2Text", label: "Valor 2: texto", type: "text", default: "Atención cercana" },
      { key: "v3Title", label: "Valor 3: título", type: "text", default: "Calidad" },
      { key: "v3Text", label: "Valor 3: texto", type: "text", default: "En cada detalle" }
    ]
  },
  {
    key: "servicesHead",
    label: "Tratamientos (encabezado)",
    help: "El título de la sección. Las tarjetas de tratamientos se editan en “Tratamientos”.",
    fields: [
      { key: "visible", label: "Mostrar esta sección", type: "bool", default: true },
      { key: "eyebrow", label: "Frase pequeña superior", type: "text", default: "NUESTROS TRATAMIENTOS" },
      { key: "title", label: "Título", type: "text", default: "Todo lo que tu sonrisa necesita." },
      { key: "text", label: "Texto", type: "textarea", default: "Soluciones odontológicas para cuidar tu salud, prevenir y recuperar la confianza al sonreír." }
    ]
  },
  {
    key: "feature",
    label: "Banda destacada",
    help: "La franja oscura con foto en el centro de la página.",
    fields: [
      { key: "visible", label: "Mostrar esta sección", type: "bool", default: true },
      { key: "eyebrow", label: "Frase pequeña superior", type: "text", default: "TU TRANQUILIDAD ES PRIMERO" },
      { key: "title", label: "Título", type: "text", default: "Un equipo que te escucha. Un cuidado que se nota." },
      { key: "text", label: "Texto", type: "textarea", default: "Te explicamos cada paso y te ayudamos a elegir el tratamiento adecuado según tu evaluación profesional." },
      { key: "buttonText", label: "Texto del botón", type: "text", default: "Quiero una evaluación" },
      { key: "image", label: "Imagen", type: "image", default: UNSPLASH("photo-1606811841689-23dfddce3e95", 900) }
    ]
  },
  {
    key: "results",
    label: "Antes y después",
    help: "Comparador con barra deslizante. Sube tus propias fotos de casos (con permiso del paciente).",
    fields: [
      vis,
      { key: "eyebrow", label: "Frase pequeña superior", type: "text", default: "Resultados" },
      { key: "title", label: "Título", type: "text", default: "Un espacio para mostrar el proceso completo." },
      { key: "text", label: "Texto", type: "textarea", default: "Tres casos de ejemplo, todavía sin fotografías de pacientes. Desliza las barras para probar la comparación." },
      { key: "beforeLabel", label: "Etiqueta de la imagen izquierda", type: "text", default: "Antes" },
      { key: "afterLabel", label: "Etiqueta de la imagen derecha", type: "text", default: "Después" },
      { key: "before", label: "Caso 1: imagen de antes", type: "image", default: "" },
      { key: "after", label: "Caso 1: imagen de después", type: "image", default: "" },
      ...[2,3].flatMap(i => [{ key: `before${i}`, label: `Caso ${i}: imagen de antes`, type: "image", default: "" }, { key: `after${i}`, label: `Caso ${i}: imagen de después`, type: "image", default: "" }]),
      ...pairs("b", "Dato", [
        ["Evaluación inicial", "Revisamos tu salud bucal y definimos objetivos contigo."],
        ["Plan por etapas", "Cada paso queda anotado en tu historial."],
        ["Control de resultados", "Te citamos para revisar cómo evoluciona todo."]
      ])
    ]
  },
  {
    key: "stats",
    label: "Cifras",
    help: "Franja con cuatro datos. Los dos primeros se calculan solos (tratamientos y horas de atención por semana).",
    fields: [
      vis,
      { key: "s1Label", label: "Dato 1 (cantidad de tratamientos)", type: "text", default: "Tratamientos" },
      { key: "s2Label", label: "Dato 2 (horas de atención por semana)", type: "text", default: "Horas de atención por semana" },
      { key: "s3Value", label: "Dato 3: valor", type: "text", default: "24/7" },
      { key: "s3Label", label: "Dato 3: texto", type: "text", default: "Reserva desde el celular" },
      { key: "s4Value", label: "Dato 4: valor", type: "text", default: "1 h" },
      { key: "s4Label", label: "Dato 4: texto", type: "text", default: "Por cita, sin apuros" }
    ]
  },
  {
    key: "process",
    label: "Tu primera visita",
    help: "Los pasos desde que reservas hasta que empieza tu tratamiento.",
    fields: [
      vis,
      { key: "eyebrow", label: "Frase pequeña superior", type: "text", default: "Cómo funciona" },
      { key: "title", label: "Título", type: "text", default: "De la reserva a tu sonrisa en cuatro pasos." },
      { key: "text", label: "Texto", type: "textarea", default: "Sin llamadas ni esperas. Todo queda en tu portal." },
      ...pairs("p", "Paso", [
        ["Elige tu hora", "Ves los turnos libres en tiempo real y reservas en segundos."],
        ["Recibe tu confirmación", "Te llega un correo con la cita y un archivo para tu calendario."],
        ["Evaluación con diagnóstico", "Revisamos tu boca, te mostramos imágenes y explicamos tus opciones."],
        ["Tratamiento y seguimiento", "Cada procedimiento queda en tu historial y recibes recordatorios."]
      ])
    ]
  },
  {
    key: "team",
    label: "Especialistas",
    help: "Sección del equipo profesional.",
    fields: [
      { key: "visible", label: "Mostrar esta sección", type: "bool", default: true },
      { key: "eyebrow", label: "Frase pequeña superior", type: "text", default: "ATENCIÓN PROFESIONAL" },
      { key: "title", label: "Título", type: "text", default: "Personas que cuidan de personas." },
      { key: "text", label: "Texto", type: "textarea", default: "Queremos que cada visita sea una experiencia positiva. Nuestro enfoque combina escucha, orientación y atención odontológica responsable." },
      { key: "check1", label: "Punto 1", type: "text", default: "Evaluación según tus necesidades" },
      { key: "check2", label: "Punto 2", type: "text", default: "Explicación clara de cada procedimiento" },
      { key: "check3", label: "Punto 3", type: "text", default: "Acompañamiento durante tu tratamiento" },
      { key: "linkText", label: "Texto del enlace", type: "text", default: "Conversemos sobre tu sonrisa" },
      { key: "image", label: "Imagen", type: "image", default: UNSPLASH("photo-1588776814546-1ffcf47267a5", 1000) }
    ]
  },
  {
    key: "plans",
    label: "Planes de cuidado",
    help: "Planes y precios confirmados por el responsable del proyecto. Revisa los servicios incluidos antes de publicar.",
    fields: [
      vis,
      { key: "eyebrow", label: "Frase pequeña superior", type: "text", default: "Planes" },
      { key: "title", label: "Título", type: "text", default: "Elige cómo cuidarte." },
      { key: "text", label: "Texto", type: "textarea", default: "Compara las opciones de cuidado y consulta cuál se adapta a ti." },
      { key: "p1Name", label: "Plan 1: nombre", type: "text", default: "Revisión" },
      { key: "p1Price", label: "Plan 1: precio", type: "text", default: "S/ 80" },
      { key: "p1Note", label: "Plan 1: nota", type: "text", default: "por visita" },
      { key: "p1Items", label: "Plan 1: puntos (sepáralos con |)", type: "textarea", default: "Evaluación general|Diagnóstico con imágenes|Presupuesto por escrito" },
      { key: "p2Name", label: "Plan 2: nombre", type: "text", default: "Cuidado completo" },
      { key: "p2Price", label: "Plan 2: precio", type: "text", default: "S/ 220" },
      { key: "p2Note", label: "Plan 2: nota", type: "text", default: "por año" },
      { key: "p2Items", label: "Plan 2: puntos (sepáralos con |)", type: "textarea", default: "Dos limpiezas al año|Revisión cada seis meses|Radiografía anual|Recordatorios por correo" },
      { key: "p3Name", label: "Plan 3: nombre", type: "text", default: "Familiar" },
      { key: "p3Price", label: "Plan 3: precio", type: "text", default: "S/ 560" },
      { key: "p3Note", label: "Plan 3: nota", type: "text", default: "por año, hasta 4 personas" },
      { key: "p3Items", label: "Plan 3: puntos (sepáralos con |)", type: "textarea", default: "Todo el plan Cuidado completo|Hasta cuatro personas|Atención para niños|Una sola agenda familiar" }
    ]
  },
  {
    key: "tips",
    label: "Consejos de salud bucal",
    help: "Cuatro consejos breves para el cuidado en casa.",
    fields: [
      vis,
      { key: "eyebrow", label: "Frase pequeña superior", type: "text", default: "En casa" },
      { key: "title", label: "Título", type: "text", default: "Cuatro hábitos que sí funcionan." },
      { key: "text", label: "Texto", type: "textarea", default: "Consejos generales de higiene. Para tu caso, consulta con tu odontólogo." },
      ...pairs("t", "Consejo", [
        ["Cepíllate dos veces al día", "Dos minutos con pasta con flúor. Cambia el cepillo cada tres meses."],
        ["Hilo dental cada noche", "Llega donde el cepillo no. Antes de dormir es lo mejor."],
        ["Revisión periódica", "Una vez al año o cada seis meses, según te indique tu odontólogo."],
        ["Agua en vez de jugo", "Menos azúcar entre comidas protege tu esmalte."]
      ])
    ]
  },
  {
    key: "faq",
    label: "Preguntas frecuentes",
    help: "Seis preguntas con su respuesta. Déjalas en blanco para ocultar una.",
    fields: [
      vis,
      { key: "eyebrow", label: "Frase pequeña superior", type: "text", default: "Preguntas" },
      { key: "title", label: "Título", type: "text", default: "Lo que más nos preguntan." },
      { key: "text", label: "Texto", type: "textarea", default: "Si tu duda no está aquí, escríbenos." },
      ...pairs("q", "Pregunta", [
        ["¿Cómo reservo?", "Elige tratamiento, sede, preferencia de profesional y horario. Completa tus datos y descarga el comprobante PDF. No necesitas crear una cuenta."],
        ["¿Recibo confirmación?", "Al finalizar puedes descargar un PDF con la información de tu reserva. Por ahora el comprobante se descarga en tu dispositivo."],
        ["¿Puedo cancelar?", "Si reservaste con tu cuenta, puedes gestionar la cita desde Mis citas. Para reservas como invitado, conserva tu referencia y solicita ayuda a la sede. En la demostración, el administrador puede gestionar la reserva."],
        ["¿Cuánto dura una cita?", "Una hora."],
        ["¿Atienden niños?", "Sí, tenemos odontopediatría."],
        ["¿Qué tratamiento necesito?", "Reserva una evaluación general. Te explicamos las opciones y su costo."]
      ])
    ]
  },
  {
    key: "appointment",
    label: "Reservar cita",
    help: "Sección que invita a crear la cuenta y reservar.",
    fields: [
      { key: "visible", label: "Mostrar esta sección", type: "bool", default: true },
      { key: "eyebrow", label: "Frase pequeña superior", type: "text", default: "DA EL PRIMER PASO" },
      { key: "title", label: "Título", type: "text", default: "Tu próxima sonrisa comienza aquí." },
      { key: "text", label: "Texto", type: "textarea", default: "Crea tu cuenta una sola vez. Después podrás elegir día y hora, ver tus citas y consultar tu historial de tratamientos." },
      { key: "s1Title", label: "Paso 1: título", type: "text", default: "Crea tu cuenta" },
      { key: "s1Text", label: "Paso 1: texto", type: "text", default: "Con tu nombre, teléfono y correo." },
      { key: "s2Title", label: "Paso 2: título", type: "text", default: "Elige día y hora" },
      { key: "s2Text", label: "Paso 2: texto", type: "text", default: "Verás en tiempo real qué horarios están libres." },
      { key: "s3Title", label: "Paso 3: título", type: "text", default: "Tu cita queda confirmada" },
      { key: "s3Text", label: "Paso 3: texto", type: "text", default: "Podrás verla o cancelarla desde tu portal." }
    ]
  },
  {
    key: "contact",
    label: "Contacto y mapa",
    help: "La dirección, teléfono y horario salen de “Datos de la clínica”.",
    fields: [
      { key: "visible", label: "Mostrar esta sección", type: "bool", default: true },
      { key: "eyebrow", label: "Frase pequeña superior", type: "text", default: "ENCUÉNTRANOS" },
      { key: "title", label: "Título", type: "text", default: "Estamos cerca de ti." },
      { key: "text", label: "Texto", type: "textarea", default: "Visítanos o contáctanos para coordinar tu próxima evaluación." }
    ]
  },
  {
    key: "pages",
    label: "Encabezados de las páginas",
    help: "Título y texto que aparecen arriba de cada página interna.",
    fields: [
      { key: "nosotrosEyebrow", label: "Nosotros: frase superior", type: "text", default: "Nosotros" },
      { key: "nosotrosTitle", label: "Nosotros: título", type: "text", default: "Cuidado cercano, explicado con claridad." },
      { key: "nosotrosText", label: "Nosotros: texto", type: "text", default: "Así trabajamos desde la primera consulta hasta el último control." },
      { key: "tratamientosEyebrow", label: "Tratamientos: frase superior", type: "text", default: "Tratamientos" },
      { key: "tratamientosTitle", label: "Tratamientos: título", type: "text", default: "Todo lo que tu sonrisa necesita." },
      { key: "tratamientosText", label: "Tratamientos: texto", type: "text", default: "Cada tratamiento empieza con una evaluación." },
      { key: "equipoEyebrow", label: "Equipo: frase superior", type: "text", default: "Equipo" },
      { key: "equipoTitle", label: "Equipo: título", type: "text", default: "Personas que cuidan de personas." },
      { key: "equipoText", label: "Equipo: texto", type: "text", default: "Conoce cómo trabajamos y qué áreas atendemos." },
      { key: "resultadosEyebrow", label: "Resultados: frase superior", type: "text", default: "Resultados" },
      { key: "resultadosTitle", label: "Resultados: título", type: "text", default: "Antes y después, con perspectiva." },
      { key: "resultadosText", label: "Resultados: texto", type: "text", default: "Explora tres espacios de ejemplo con comparadores interactivos, todavía sin fotografías." },
      { key: "planesEyebrow", label: "Planes: frase superior", type: "text", default: "Planes" },
      { key: "planesTitle", label: "Planes: título", type: "text", default: "Elige cómo cuidarte." },
      { key: "planesText", label: "Planes: texto", type: "text", default: "Opciones pensadas para cada etapa de tu vida." },
      { key: "visitaEyebrow", label: "Primera visita: frase superior", type: "text", default: "Tu primera visita" },
      { key: "visitaTitle", label: "Primera visita: título", type: "text", default: "Sin sorpresas desde el primer día." },
      { key: "visitaText", label: "Primera visita: texto", type: "text", default: "Así es el recorrido y qué puedes hacer en casa mientras tanto." },
      { key: "blogEyebrow", label: "Blog: frase superior", type: "text", default: "Blog" },
      { key: "blogTitle", label: "Blog: título", type: "text", default: "Consejos para cuidar tu sonrisa." },
      { key: "blogText", label: "Blog: texto", type: "text", default: "Artículos cortos escritos por nuestro equipo." },
      { key: "preguntasEyebrow", label: "Preguntas frecuentes: frase superior", type: "text", default: "Preguntas" },
      { key: "preguntasTitle", label: "Preguntas frecuentes: título", type: "text", default: "Lo que más nos preguntan." },
      { key: "preguntasText", label: "Preguntas frecuentes: texto", type: "text", default: "Si no encuentras tu duda, escríbenos." },
      { key: "contactoEyebrow", label: "Contacto: frase superior", type: "text", default: "Contacto" },
      { key: "contactoTitle", label: "Contacto: título", type: "text", default: "Estamos cerca de ti." },
      { key: "contactoText", label: "Contacto: texto", type: "text", default: "Escríbenos o visítanos para coordinar tu evaluación." },
      { key: "citaEyebrow", label: "Reservar: frase superior", type: "text", default: "Reservar" },
      { key: "citaTitle", label: "Reservar: título", type: "text", default: "Pide tu cita." },
      { key: "citaText", label: "Reservar: texto", type: "text", default: "Crea tu cuenta y elige el día y la hora que prefieras." },
      { key: "privacidadEyebrow", label: "Privacidad: frase superior", type: "text", default: "Legal" },
      { key: "privacidadTitle", label: "Privacidad: título", type: "text", default: "Aviso de privacidad." },
      { key: "privacidadText", label: "Privacidad: texto", type: "text", default: "Cómo cuidamos tus datos." }
    ]
  },
  {
    key: "cta",
    label: "Banda de reserva",
    help: "La franja que cierra las páginas.",
    fields: [
      { key: "title", label: "Título", type: "text", default: "Tu próxima sonrisa comienza aquí." },
      { key: "text", label: "Texto", type: "text", default: "Reserva tu evaluación y recibe la confirmación en tu correo." },
      { key: "buttonText", label: "Texto del botón", type: "text", default: "Reservar cita" }
    ]
  },
  {
    key: "legal",
    label: "Aviso de privacidad",
    help: "Texto de la página Privacidad.",
    fields: [
      { key: "p1Title", label: "Bloque 1: título", type: "text", default: "Qué datos recogemos" },
      { key: "p1Text", label: "Bloque 1: texto", type: "textarea", default: "La reserva solicita tu nombre, correo, celular, tratamiento, sede, preferencia de profesional y horario. Crear una cuenta es opcional. En el modo conectado, tu contraseña no se guarda como texto legible." },
      { key: "p2Title", label: "Bloque 2: título", type: "text", default: "Para qué los usamos" },
      { key: "p2Text", label: "Bloque 2: texto", type: "textarea", default: "Los datos permiten gestionar la cita y crear tu comprobante. El PDF se genera en tu dispositivo y se descarga cuando lo solicitas. El asistente de preguntas frecuentes funciona dentro de esta página y no envía tus preguntas a un servicio de inteligencia artificial externo." },
      { key: "p3Title", label: "Bloque 3: título", type: "text", default: "Almacenamiento de esta demostración" },
      { key: "p3Text", label: "Bloque 3: texto", type: "textarea", default: "En modo demostración la información se guarda en este navegador. Puedes borrarla con Reiniciar la demo. En el modo conectado, las reservas se guardan en la base de datos del sitio y pueden ser gestionadas por el administrador. Usa únicamente datos de prueba durante esta revisión." },
      { key: "p4Title", label: "Bloque 4: título", type: "text", default: "Responsable y canal de atención" },
      { key: "p4Text", label: "Bloque 4: texto", type: "textarea", default: "El responsable del tratamiento, el canal para solicitudes sobre tus datos y los plazos de conservación están pendientes de confirmar. Las direcciones y responsables de sedes mostrados son ficticios. Esta información deberá completarse junto con el aviso de privacidad antes de ofrecer atención real." }
    ]
  },
  {
    key: "theme",
    label: "Apariencia",
    help: "Prueba las cuatro paletas y los modos claro y oscuro antes de guardar. La identidad usa Fraunces y Manrope.",
    fields: [
      { key: "preset", label: "Paleta de colores", type: "select", default: "bosque", options: [["bosque", "Verde jade y blanco · video"], ["noche", "Azul noche y dorado"], ["vino", "Vino y rosa"], ["cielo", "Azul cielo y menta"]] },
      { key: "fonts", label: "Tipografías", type: "select", default: "editorial", options: [["editorial", "Fraunces y Manrope (editorial)"]] },
      { key: "mode", label: "Tema al abrir el sitio", type: "select", default: "claro", options: [["claro", "Claro"], ["oscuro", "Oscuro"]] },
      { key: "radius", label: "Esquinas de botones y tarjetas", type: "select", default: "suave", options: [["recto", "Rectas"], ["suave", "Suaves"], ["redondo", "Muy redondeadas"]] }
    ]
  }
];

export const DEFAULT_SERVICES = [
  { icon: "Sparkles", title: "Estética dental", text: "Tratamientos pensados para realzar tu sonrisa con naturalidad." },
  { icon: "ShieldCheck", title: "Odontología general", text: "Prevención, diagnóstico y cuidado para mantener tu salud bucal." },
  { icon: "Smile", title: "Ortodoncia", text: "Opciones para mejorar la alineación y función de tu sonrisa." },
  { icon: "Gem", title: "Rehabilitación oral", text: "Recupera comodidad, función y confianza al sonreír." },
  { icon: "HeartPulse", title: "Endodoncia", text: "Atención especializada para conservar tus piezas dentales." },
  { icon: "Stethoscope", title: "Odontopediatría", text: "Cuidado amable y cercano para las sonrisas más pequeñas." }
];

export const SERVICE_ICONS = ["Sparkles", "ShieldCheck", "Smile", "Gem", "HeartPulse", "Stethoscope", "Star", "Crown", "Syringe", "Baby", "Activity", "BadgeCheck"];

// Horario semanal: 0 = domingo ... 6 = sábado. Cada hora es el inicio de una cita de 1 hora.
const MORNING = ["09:00", "10:00", "11:00", "12:00"];
const AFTERNOON = ["15:00", "16:00", "17:00", "18:00"];
export const DEFAULT_SCHEDULE = {
  0: [],
  1: [...MORNING, ...AFTERNOON],
  2: [...MORNING, ...AFTERNOON],
  3: [...MORNING, ...AFTERNOON],
  4: [...MORNING, ...AFTERNOON],
  5: [...MORNING, ...AFTERNOON],
  6: MORNING
};
export const DEFAULT_WEEKS_AHEAD = 6;

export const EXTRA_SERVICE_OPTIONS = ["Evaluación general", "Limpieza dental"];

export const THEME_REVISION = "video-20261128";
export const defaultsFor = (sectionKey) => {
  const s = SECTIONS.find((x) => x.key === sectionKey);
  const values = s ? Object.fromEntries(s.fields.map((f) => [f.key, f.default])) : {};
  if (sectionKey === "theme") values.paletteRevision = THEME_REVISION;
  return values;
};
// Adopta el rediseño también en configuraciones anteriores. Al guardar una
// paleta después de esta revisión, se respeta la nueva elección del panel.
export const resolveSection = (key, saved = {}) => {
  const values = { ...defaultsFor(key), ...saved };
  if (key === "theme" && saved.paletteRevision !== THEME_REVISION) {
    return { ...values, preset: "bosque", mode: "claro", paletteRevision: THEME_REVISION };
  }
  return values;
};
export const allDefaults = () => Object.fromEntries(SECTIONS.map((s) => [s.key, defaultsFor(s.key)]));


// Artículos de ejemplo del blog. Se crean la primera vez; después se administran desde el panel (Blog).
export const DEFAULT_POSTS = [
  {
    title: "Cómo cuidar tus dientes cada día",
    category: "Prevención",
    excerpt: "Tres hábitos simples que protegen tu sonrisa entre una visita y otra.",
    image: "/img/art/shieldcheck.svg",
    body: "Cepillarte después de cada comida es el hábito que más protege tus dientes. Dedícale unos dos minutos y no olvides la lengua.\n\nEl hilo dental limpia los espacios donde el cepillo no llega. Usarlo una vez al día ayuda a prevenir caries y problemas en las encías.\n\nLas visitas de control permiten detectar a tiempo lo que aún no duele. Consulta con tu odontólogo cada cuánto te conviene volver."
  },
  {
    title: "Qué esperar de tu primera consulta",
    category: "Tu visita",
    excerpt: "Así es la primera visita, paso a paso, para que llegues con tranquilidad.",
    image: "/img/art/smile.svg",
    body: "Empezamos conversando. Queremos saber qué te preocupa y qué esperas de tu tratamiento.\n\nLuego revisamos tu boca y te explicamos lo que vemos, con palabras sencillas.\n\nAl final conoces las opciones, los tiempos y los costos. Tú decides cómo seguir."
  },
  {
    title: "Cuándo conviene una limpieza dental",
    category: "Prevención",
    excerpt: "La limpieza profesional quita lo que el cepillo no puede. Te contamos cuándo hacerla.",
    image: "/img/art/sparkles.svg",
    body: "La placa que se endurece se convierte en sarro, y el sarro solo se retira con una limpieza profesional.\n\nLa frecuencia depende de cada persona. Tu odontólogo te dirá cada cuánto necesitas volver según el estado de tus encías y tus dientes.\n\nSi notas sangrado al cepillarte o mal aliento que no se va, es buena señal para reservar una evaluación."
  }
];
