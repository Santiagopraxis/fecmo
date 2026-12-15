/**
 * Envío de correos con Resend (API REST, sin dependencias).
 * Variables: RESEND_API_KEY, ORDERS_EMAIL_TO (correo de FECMO que recibe pedidos y PQR)
 * y ORDERS_EMAIL_FROM (remitente de un dominio verificado en Resend, ej. "FECMO <pedidos@industriasfecmo.com>").
 */
const KEY = process.env.RESEND_API_KEY ?? "";
const FROM = process.env.ORDERS_EMAIL_FROM ?? "";
export const TEAM_EMAIL = process.env.ORDERS_EMAIL_TO ?? "";

export function isEmailConfigured(): boolean {
  return Boolean(KEY && FROM && TEAM_EMAIL);
}

export async function sendEmail(opts: {
  to: string | string[];
  subject: string;
  html: string;
  replyTo?: string;
  idempotencyKey?: string;
}): Promise<boolean> {
  if (!isEmailConfigured()) {
    console.warn("Correo no configurado; no se envió:", opts.subject);
    return false;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${KEY}`,
      "Content-Type": "application/json",
      ...(opts.idempotencyKey ? { "Idempotency-Key": opts.idempotencyKey.slice(0, 256) } : {}),
    },
    body: JSON.stringify({
      from: FROM,
      to: Array.isArray(opts.to) ? opts.to : [opts.to],
      subject: opts.subject,
      html: opts.html,
      ...(opts.replyTo ? { reply_to: opts.replyTo } : {}),
    }),
  });
  if (!res.ok) {
    console.error("Resend falló", res.status, await res.text().catch(() => ""));
    return false;
  }
  return true;
}

/** Escapa texto que escribió el cliente antes de meterlo en un correo HTML. */
export function esc(s: string | number | null | undefined): string {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Plantilla sencilla con la marca: título, párrafos y una tabla opcional. */
export function emailLayout(title: string, body: string): string {
  return `<!doctype html><html><body style="margin:0;background:#f4f6f8;font-family:Arial,Helvetica,sans-serif;color:#0a2233">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:14px;overflow:hidden">
<tr><td style="background:#062C47;padding:22px 28px;color:#ffffff;font-size:18px;font-weight:bold;letter-spacing:.3px">Industrias FECMO</td></tr>
<tr><td style="padding:28px"><h1 style="margin:0 0 16px;font-size:22px;color:#062C47">${esc(title)}</h1>${body}</td></tr>
<tr><td style="padding:18px 28px;background:#f4f6f8;font-size:12px;color:#5b6b78">Industrias FECMO · Armenia, Quindío · industriasfecmo.com</td></tr>
</table></td></tr></table></body></html>`;
}
