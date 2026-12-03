export const RESERVED_SLUGS = new Set([
  "painel",
  "entrar",
  "login",
  "cadastro",
  "signup",
  "register",
  "mobile",
  "termos",
  "privacidade",
  "api",
  "admin",
  "app",
  "www",
  "confeita",
  "static",
  "icons",
  "images",
  "assets",
  "manifest",
  "sw",
  "robots",
  "sitemap",
  "favicon",
  "suporte",
  "ajuda",
  "conta",
  "configuracoes",
  "checkout",
  "billing",
  "webhook",
  "webhooks",
  "auth",
  "oauth",
]);

export function normalizeSlug(raw: string): string {
  return raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-")
    .slice(0, 40);
}

export function validateSlugFormat(raw: string):
  | { ok: true; slug: string }
  | { ok: false; slug: string; reason: string } {
  const slug = normalizeSlug(raw);
  if (slug.length < 3) {
    return {
      ok: false,
      slug,
      reason: "O link deve ter pelo menos 3 letras ou números.",
    };
  }
  if (RESERVED_SLUGS.has(slug)) {
    return {
      ok: false,
      slug,
      reason: "Esse endereço é reservado do sistema. Escolha outro nome.",
    };
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return {
      ok: false,
      slug,
      reason: "Use apenas letras minúsculas, números e hífens.",
    };
  }
  return { ok: true, slug };
}
