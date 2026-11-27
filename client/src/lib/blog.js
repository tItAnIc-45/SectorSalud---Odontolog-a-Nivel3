// Utilidades del blog compartidas por la página pública y el panel.
export const slugify = (t) => String(t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "articulo";
export const paragraphs = (body) => String(body || "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
export const readMinutes = (body) => Math.max(1, Math.round(String(body || "").split(/\s+/).length / 200));
