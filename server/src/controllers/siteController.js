import { Content } from "../models/Content.js";
import { Service } from "../models/Service.js";
import { Post } from "../models/Post.js";
import { HttpError } from "../utils.js";
import { EXTRA_SERVICE_OPTIONS } from "../../../shared/defaultContent.js";

// Información pública que necesita la página de inicio y el portal.
export const SiteController = {
  async show(_req, res) {
    const services = await Service.visible();
    res.json({
      content: await Content.all(),
      services,
      schedule: await Content.schedule(),
      weeksAhead: await Content.weeksAhead(),
      serviceOptions: [...EXTRA_SERVICE_OPTIONS, ...services.map((s) => s.title)]
    });
  },

  // Blog público: lista y artículo.
  blog: async (_req, res) => res.json(await Post.published()),
  async post(req, res) {
    const p = await Post.bySlug(String(req.params.slug));
    if (!p) throw new HttpError(404, "No encontramos ese artículo.");
    res.json(p);
  }
};
