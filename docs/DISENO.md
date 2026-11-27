# Guía de diseño: Tu Plus Odontología (nivel 3 Corporativo)

Los valores salen de `src/styles/tokens.css`. Si cambias un color ahí, cambia en toda la página.

## Colores

| Nombre | Valor | Uso |
|---|---|---|
| Azul profundo (`--navy`) | `#122c3d` | Texto, fondos oscuros |
| Azul noche (`--deep`) | `#0a1e2b` | Barra superior y pie |
| Dorado (`--gold`) | `#e9b93a` | Botón principal y detalles |
| Dorado oscuro (`--gold-deep`) | `#a97a0b` | Texto dorado sobre fondo claro |
| Turquesa (`--turq`) | `#25c4d2` | Foco e iconos |
| Crema (`--bg`) | `#fbf7ee` | Fondo claro |

## Tipografía

| Rol | Fuente | Pesos |
|---|---|---|
| Títulos | Fraunces (variable), con cursiva en la parte destacada | 400 y 500 |
| Texto | Manrope (variable) | 400, 500 y 600 |

Regla de la plantilla: máximo tres pesos (400, 500, 600) y ningún texto menor a 12 px.

## Componentes y movimiento

| Componente | Detalle |
|---|---|
| Botón dorado | Degradado dorado; sube 2 px al pasar el cursor |
| Etiqueta numerada | Número, línea y frase; se renumera si una sección se oculta |
| Fila de especialidad | Número, ilustración en arco, texto y flecha que gira |
| Marcos de foto | Arco o disco con filete dorado |
| Movimiento | Colibrí que aletea, cinta de frases, efectos al pasar el cursor |
| Modo oscuro | Botón Tema en la cabecera |

## Accesibilidad

| Punto | Cómo se cumple |
|---|---|
| Teclado | Todo se usa con teclado; hay enlace para saltar al contenido |
| Foco | `:focus-visible` con anillo visible |
| Imágenes decorativas | `alt=""` |
| Movimiento | Se detiene con `prefers-reduced-motion` |
| Campos en móvil | 16 px para que iOS no haga zoom |
