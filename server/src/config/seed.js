import bcrypt from "bcryptjs";
import { ADMIN_EMAIL, ADMIN_NAME, ADMIN_PASSWORD, isProd } from "./env.js";
import { User } from "../models/User.js";
import { Service } from "../models/Service.js";
import { Post } from "../models/Post.js";
import { DEFAULT_SERVICES, DEFAULT_POSTS } from "../../../shared/defaultContent.js";

export async function seed() {
  // Servicios iniciales (solo la primera vez).
  if ((await Service.count()) === 0) for (const s of DEFAULT_SERVICES) await Service.create(s);

  // Artículos de ejemplo del blog (solo la primera vez).
  if ((await Post.count()) === 0) for (const p of DEFAULT_POSTS) await Post.create({ ...p, published: true });

  // Cuenta de administrador (solo si todavía no existe ninguna).
  if ((await User.countAdmins()) === 0) {
    const existing = await User.findByEmail(ADMIN_EMAIL);
    if (existing) await User.setRole(existing.id, "admin");
    else await User.create({ email: ADMIN_EMAIL, password_hash: bcrypt.hashSync(ADMIN_PASSWORD, 12), full_name: ADMIN_NAME, phone: "", role: "admin" });
    console.log("\n  ✔ Cuenta de administrador creada");
    console.log(`    Correo:     ${ADMIN_EMAIL}`);
    console.log(`    Contraseña: ${ADMIN_PASSWORD}   (cámbiala en Panel → Mi cuenta)\n`);
    if (isProd && ADMIN_PASSWORD === "CambiaEstaClave2026") console.warn("  ⚠ Estás en producción con la contraseña de ejemplo. Cámbiala YA.\n");
  }
}
