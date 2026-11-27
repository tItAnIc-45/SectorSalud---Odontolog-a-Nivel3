import { all, get, run } from "../config/db.js";

const COLS = "id, slug, title, category, excerpt, body, image, published, published_at, created_at";

// Convierte un título en un enlace corto: "¿Qué es una limpieza?" -> "que-es-una-limpieza".
export const slugify = (t) => String(t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "articulo";

export const Post = {
  published: () => all(`SELECT id, slug, title, category, excerpt, image, published_at FROM posts WHERE published = 1 ORDER BY published_at DESC, id DESC`),
  bySlug: (slug) => get(`SELECT ${COLS} FROM posts WHERE slug = ? AND published = 1`, [slug]),
  all: () => all(`SELECT ${COLS} FROM posts ORDER BY created_at DESC, id DESC`),
  find: (id) => get(`SELECT ${COLS} FROM posts WHERE id = ?`, [id]),
  count: async () => (await get("SELECT COUNT(*) n FROM posts")).n,
  async uniqueSlug(title, exceptId = 0) {
    const base = slugify(title); let slug = base, n = 2;
    while (await get("SELECT id FROM posts WHERE slug = ? AND id <> ?", [slug, exceptId])) slug = `${base}-${n++}`;
    return slug;
  },
  async create({ title, category, excerpt, body, image, published }) {
    const slug = await Post.uniqueSlug(title);
    const r = await run("INSERT INTO posts (slug, title, category, excerpt, body, image, published, published_at) VALUES (?,?,?,?,?,?,?, NOW())", [slug, title, category, excerpt, body, image, published ? 1 : 0]);
    return Post.find(r.insertId);
  },
  async update(id, { title, category, excerpt, body, image, published }) {
    const slug = await Post.uniqueSlug(title, id);
    await run("UPDATE posts SET slug = ?, title = ?, category = ?, excerpt = ?, body = ?, image = ?, published = ? WHERE id = ?", [slug, title, category, excerpt, body, image, published ? 1 : 0, id]);
    return Post.find(id);
  },
  remove: (id) => run("DELETE FROM posts WHERE id = ?", [id])
};
