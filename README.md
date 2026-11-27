# Tu Plus Odontología, Nivel 3 Corporativo

Hasta 12 páginas, gestor de contenidos, blog y personalización de apariencia. Parte de la plantilla Identidad visual (azul noche y dorado, Fraunces y Manrope, colibrí, logo, modo claro y oscuro) y funciona igual con o sin base de datos.

## Las 12 páginas

| Página | Ruta |
|---|---|
| Inicio | `/` |
| Nosotros | `/nosotros` |
| Tratamientos | `/tratamientos` |
| Equipo | `/equipo` |
| Resultados | `/resultados` |
| Planes | `/planes` |
| Primera visita | `/primera-visita` |
| Blog (y cada artículo) | `/blog`, `/blog/:slug` |
| Preguntas frecuentes | `/preguntas` |
| Contacto | `/contacto` |
| Reservar | `/cita` |
| Privacidad | `/privacidad` |

## Qué tiene sobre el Nivel 2

| Para el visitante y el paciente | Para el administrador |
|---|---|
| 12 páginas en lugar de 8 | Gestor de contenidos para todas las secciones y encabezados de página |
| Reprogramar una cita desde el portal | Apariencia: paleta, tipografía, modo claro u oscuro y bordes |
| Correo de confirmación con archivo para el calendario (.ics) | Calendario de turnos por día y semana |
| Resultados, planes y primera visita | Blog con borrador, publicación, categorías e imagen |
| Texto de privacidad editable | Registro de correos enviados |

Un mismo turno no se puede reservar dos veces (la base de datos lo impide). Sin datos SMTP en `.env`, los correos se simulan y se ven en el panel.

## Demostración interactiva

```bash
npm install
npm run dev
```

Abre http://localhost:5173. Sin base de datos, todo funciona de verdad y se guarda solo en el navegador. El botón "Probar la demo" (abajo a la izquierda) abre una guía con accesos directos:

| Como | Qué se puede probar |
|---|---|
| Visitante | Leer el blog, ver resultados, buscar y filtrar artículos |
| Paciente | Reservar, reprogramar y cancelar una cita |
| Administrador | Publicar un artículo, cambiar colores y textos, ver el calendario, marcar asistencias |

El botón "Reiniciar la demo" borra los datos de prueba. Cuentas: `paciente@demo.pe` y `admin@demo.pe`, clave `demo1234`.

## Con base de datos real (MySQL)

1. Crea la base: `mysql -u root -p < database/tuplus.sql`
2. Copia `.env.example` a `.env` y completa los datos de MySQL, `JWT_SECRET` y la clave del administrador.
3. `npm run dev:full` (servidor en el puerto 3001 y sitio en el 5173).
4. Para publicar: `npm run build` y luego `npm start`.

Administrador por defecto: `admin@tuplus.pe` con la clave de `ADMIN_PASSWORD`. Cámbiala antes de publicar.

## Carpetas

| Carpeta | Contenido |
|---|---|
| client/src/pages | Una página por componente |
| client/src/features/landing | Secciones reutilizables |
| client/src/features/blog | Lista y artículo del blog |
| client/src/features/portal | Portal del paciente |
| client/src/features/admin | Panel del administrador |
| client/src/app/DemoBanner.jsx | Guía de la demostración |
| client/src/lib/theme.js | Paletas y tipografías de la apariencia |
| shared/defaultContent.js | Textos iniciales y campos del gestor |
| server/src | API (Express y MySQL) |
| database/tuplus.sql | Tablas de la base de datos |

## Antes de publicar

- Reemplaza el texto de `/privacidad` por el de la clínica (se edita en el panel).
- La página Equipo no trae nombres de odontólogos: se completan en el panel.
- Los artículos de ejemplo son genéricos; edítalos o bórralos.
