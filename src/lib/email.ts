import { env } from "cloudflare:workers";

type EmailWorkerEnv = {
  RESEND_API_KEY?: string;
  RESEND_FROM_EMAIL?: string;
};

function getEmailConfig(): { apiKey: string; from: string } {
  const workerEnv = env as unknown as EmailWorkerEnv;
  const apiKey = (
    workerEnv?.RESEND_API_KEY ||
    process.env.RESEND_API_KEY ||
    ""
  ).trim();
  const from = (
    workerEnv?.RESEND_FROM_EMAIL ||
    process.env.RESEND_FROM_EMAIL ||
    "Confeita <oi@lucast.app>"
  ).trim();
  return { apiKey, from };
}

export function isEmailConfigured(): boolean {
  return Boolean(getEmailConfig().apiKey);
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendMagicLinkEmail(params: {
  to: string;
  magicUrl: string;
  atelierName?: string;
}): Promise<{ ok: boolean; error?: string }> {
  const { apiKey, from } = getEmailConfig();
  if (!apiKey) {
    return { ok: false, error: "RESEND_API_KEY não configurada." };
  }

  const rawAtelier = params.atelierName?.trim() || "sua confeitaria";
  const atelier = escapeHtml(rawAtelier);
  const safeUrl = escapeHtml(params.magicUrl);
  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background:#FAF6F0; padding:32px 16px; color:#1A1816;">
      <div style="max-width:480px; margin:0 auto; background:#FFFFFF; border:1px solid #E8E0D5; border-radius:16px; padding:28px;">
        <p style="font-size:12px; text-transform:uppercase; letter-spacing:0.12em; color:#8C3B2B; font-weight:700; margin:0 0 8px;">Confeita</p>
        <h1 style="font-size:22px; margin:0 0 12px; color:#1A1816;">Entre no painel de ${atelier}</h1>
        <p style="font-size:14px; line-height:1.55; color:#5C554E; margin:0 0 20px;">
          Clique no botão abaixo para acessar sua agenda, encomendas e catálogo online com segurança. O link expira em 15 minutos.
        </p>
        <a href="${safeUrl}" style="display:inline-block; background:#8C3B2B; color:#FAF6F0; text-decoration:none; font-weight:700; font-size:14px; padding:12px 22px; border-radius:10px;">
          Entrar no meu painel
        </a>
        <p style="font-size:12px; color:#8C8278; margin:20px 0 0; word-break:break-all;">
          Se preferir, copie este link: ${safeUrl}
        </p>
      </div>
    </div>
  `;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        subject: `Seu acesso ao painel — ${rawAtelier} | Confeita`,
        html,
      }),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.error("Resend error:", res.status, errText);
      return { ok: false, error: "Não foi possível enviar o e-mail agora." };
    }
    return { ok: true };
  } catch (err) {
    console.error("Resend fetch error:", err);
    return { ok: false, error: "Falha de rede ao enviar e-mail." };
  }
}
