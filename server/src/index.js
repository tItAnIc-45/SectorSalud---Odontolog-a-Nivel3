import express from "express";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import fs from "node:fs";
import path from "node:path";
import { DIST_DIR, PORT, UPLOADS_DIR, isProd } from "./config/env.js";
import { initDb } from "./config/db.js";
import { seed } from "./config/seed.js";
import { loadUser } from "./middleware/auth.js";
import { errorHandler } from "./middleware/errors.js";
import api from "./routes/index.js";

await initDb();
await seed();

const app = express();
app.disable("x-powered-by");
if (isProd) app.set("trust proxy", 1);
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false, crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

app.use("/uploads", express.static(UPLOADS_DIR, { maxAge: "7d" }));
app.use("/api", (req, res, next) => { res.set("Cache-Control", "no-store"); next(); }, loadUser, api);

// Si ya existe la carpeta "dist" (npm run build), el servidor entrega también la página web.
if (fs.existsSync(path.join(DIST_DIR, "index.html"))) {
  app.use(express.static(DIST_DIR, { maxAge: "1h" }));
  app.get("*", (_req, res) => res.sendFile(path.join(DIST_DIR, "index.html")));
} else {
  app.get("/", (_req, res) => res.type("text").send("API de Tu Plus funcionando. Abre la página en http://localhost:5173 (npm run dev) o ejecuta npm run build."));
}

app.use(errorHandler);
app.listen(PORT, () => console.log(`  Servidor de Tu Plus en http://localhost:${PORT}`));
