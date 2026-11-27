// Punto único de acceso a los datos. Todo el sitio importa "api" desde aquí.
// Modo demostración: mockApi (navegador). Modo real: realApi (servidor + MySQL). Ver src/lib/config.js.
import { USE_BACKEND } from "@/lib/config.js";
import { realApi } from "@/lib/realApi.js";
import { mockApi } from "@/lib/mockApi.js";

export const api = USE_BACKEND ? realApi : mockApi;
export const friendlyError = (e) => e?.message || "Ocurrió un error. Inténtalo de nuevo.";
