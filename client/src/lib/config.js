// ┌──────────────────────────────────────────────────────────────────────────┐
// │ MODO DEMOSTRACIÓN (por defecto): sin base de datos, los datos se guardan │
// │ en el navegador (src/lib/mockApi.js). Sirve para mostrar la plantilla.   │
// │                                                                          │
// │ PARA USAR EL SERVIDOR REAL (Express + MySQL), desde la carpeta raíz:     │
// │   1. Copia .env.example como .env y completa los datos de MySQL.         │
// │   2. Ejecuta: npm run dev:full                                           │
// │ Para publicar con servidor real, compila con: VITE_USE_BACKEND=true      │
// └──────────────────────────────────────────────────────────────────────────┘
export const USE_BACKEND = __USE_BACKEND__ || import.meta.env.VITE_USE_BACKEND === "true";
export const DEMO_KEY = "tuplus-demo-nivel-3";
