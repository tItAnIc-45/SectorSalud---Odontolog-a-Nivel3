import multer from "multer";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { UPLOADS_DIR } from "../config/env.js";
import { HttpError } from "../utils.js";

// Se guarda con nombre aleatorio y la extensión se decide por el contenido real del archivo (no por el nombre).
const raw = multer({
  storage: multer.diskStorage({ destination: UPLOADS_DIR, filename: (_q, _f, cb) => cb(null, crypto.randomBytes(12).toString("hex") + ".tmp") }),
  limits: { fileSize: 6 * 1024 * 1024, files: 1 }
}).single("file");

function detect(file) {
  const fd = fs.openSync(file, "r"); const b = Buffer.alloc(12); fs.readSync(fd, b, 0, 12, 0); fs.closeSync(fd);
  if (b[0] === 0x89 && b.toString("latin1", 1, 4) === "PNG") return "png";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b.toString("latin1", 0, 4) === "GIF8") return "gif";
  if (b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") return "webp";
  return null;
}

export function uploadImage(req, res, next) {
  raw(req, res, (err) => {
    if (err) return next(new HttpError(400, err.code === "LIMIT_FILE_SIZE" ? "La imagen pesa más de 6 MB." : "No se pudo recibir el archivo."));
    if (!req.file) return next(new HttpError(400, "Elige una imagen."));
    const ext = detect(req.file.path);
    if (!ext) { fs.unlinkSync(req.file.path); return next(new HttpError(400, "Solo se permiten imágenes JPG, PNG, WEBP o GIF.")); }
    const name = path.basename(req.file.path, ".tmp") + "." + ext;
    fs.renameSync(req.file.path, path.join(UPLOADS_DIR, name));
    req.uploaded = { name, url: `/uploads/${name}` };
    next();
  });
}
