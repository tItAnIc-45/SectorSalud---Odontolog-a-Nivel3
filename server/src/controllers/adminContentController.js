import fs from "node:fs";
import path from "node:path";
import { Content } from "../models/Content.js";
import { Service } from "../models/Service.js";
import { Post } from "../models/Post.js";
import { SERVICE_ICONS } from "../../../shared/defaultContent.js";
import { UPLOADS_DIR } from "../config/env.js";
import { bad, HttpError, str } from "../utils.js";

export const AdminContentController = {
  // --- Textos e imágenes de cada sección ---
  show: async (_req, res) => res.json({ sections: Content.schema, values: await Content.all() }),

  async saveSection(req, res) {
    if (!Content.has(req.params.key)) throw new HttpError(404, "Sección no encontrada.");
    try { res.json(await Content.saveSection(req.params.key, req.body || {})); }
    catch (e) { throw bad(e.message); }
  },
  async resetSection(req, res) {
    if (!Content.has(req.params.key)) throw new HttpError(404, "Sección no encontrada.");
    await Content.reset(req.params.key);
    res.json(await Content.section(req.params.key));
  },

  // --- Tarjetas de tratamientos ---
  services: async (_req, res) => res.json(await Service.all()),
  async createService(req, res) {
    res.status(201).json(await Service.create(AdminContentController._service(req.body)));
  },
  async updateService(req, res) {
    if (!(await Service.find(Number(req.params.id)))) throw new HttpError(404, "Tratamiento no encontrado.");
    res.json(await Service.update(Number(req.params.id), AdminContentController._service(req.body)));
  },
  async deleteService(req, res) { await Service.remove(Number(req.params.id)); res.json({ ok: true }); },
  async reorderServices(req, res) {
    const ids = Array.isArray(req.body.ids) ? req.body.ids.map(Number).filter(Number.isInteger) : [];
    await Service.reorder(ids); res.json(await Service.all());
  },
  _service(b) {
    const title = str(b.title, 80), text = str(b.text, 400);
    if (!title) throw bad("El tratamiento necesita un nombre.");
    return { icon: SERVICE_ICONS.includes(b.icon) ? b.icon : "Sparkles", title, text, visible: b.visible !== false };
  },

  // --- Blog ---
  posts: async (_req, res) => res.json(await Post.all()),
  async createPost(req, res) { res.status(201).json(await Post.create(AdminContentController._post(req.body))); },
  async updatePost(req, res) {
    if (!(await Post.find(Number(req.params.id)))) throw new HttpError(404, "Artículo no encontrado.");
    res.json(await Post.update(Number(req.params.id), AdminContentController._post(req.body)));
  },
  async deletePost(req, res) { await Post.remove(Number(req.params.id)); res.json({ ok: true }); },
  _post(b) {
    const title = str(b.title, 150), body = String(b.body || "").trim().slice(0, 20000);
    if (!title) throw bad("El artículo necesita un título.");
    if (!body) throw bad("Escribe el contenido del artículo.");
    const image = String(b.image || "").trim();
    if (image && !/^(\/(?!\/)|https:\/\/)/.test(image)) throw bad("La imagen debe subirse desde el panel o ser un enlace https.");
    return { title, category: str(b.category, 40), excerpt: str(b.excerpt, 300), body, image: image.slice(0, 500), published: b.published !== false };
  },

  // --- Biblioteca de imágenes ---
  upload: (req, res) => res.status(201).json(req.uploaded),
  media(_req, res) {
    const files = fs.readdirSync(UPLOADS_DIR).filter((f) => /^[a-f0-9]+\.(png|jpg|gif|webp)$/.test(f))
      .map((f) => { const st = fs.statSync(path.join(UPLOADS_DIR, f)); return { name: f, url: `/uploads/${f}`, size: st.size, date: st.mtime }; })
      .sort((a, b) => b.date - a.date);
    res.json(files);
  },
  deleteMedia(req, res) {
    const name = req.params.name;
    if (!/^[a-f0-9]+\.(png|jpg|gif|webp)$/.test(name)) throw bad("Archivo inválido.");
    fs.rmSync(path.join(UPLOADS_DIR, name), { force: true });
    res.json({ ok: true });
  }
};
