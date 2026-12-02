import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

// "@" apunta a client/src y "@shared" a shared/ (textos por defecto que comparten la web y el servidor).
// Las variables VITE_* se leen del .env de la carpeta raíz.
// Modo "real" (npm run dev:full): se conecta al servidor Express y a MySQL. Sin él, modo demostración.
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  // Demo y servidor real pueden probarse a la vez sin invalidar sus módulos entre sí.
  cacheDir: mode === 'real' ? 'node_modules/.vite-real' : 'node_modules/.vite-demo',
  envDir: "..",
  define: { __USE_BACKEND__: JSON.stringify(mode === "real") },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      "@shared": fileURLToPath(new URL("../shared", import.meta.url))
    }
  },
  server: {
    fs: { allow: [".."] },
    proxy: { "/api": "http://localhost:3001", "/uploads": "http://localhost:3001" }
  }
}));
