import { NextRequest, NextResponse } from "next/server";
import { COMPANY } from "@/lib/company";
import { PQR_TYPES as TYPES, pqrAvailable } from "@/lib/pqr";
import { emailLayout, esc, sendEmail, TEAM_EMAIL } from "@/lib/email";
import { incrWithTTL, isStoreConfigured, pushToList, setJSON } from "@/lib/store";
import { clientIp } from "@/lib/validate";

export const dynamic = "force-dynamic";


function bogotaStamp(d: Date) {
  const f = new Intl.DateTimeFormat("es-CO", { timeZone: "America/Bogota", dateStyle: "long", timeStyle: "short" });
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota", year: "numeric", month: "2-digit", day: "2-digit" }).format(d).replace(/-/g, "");
  return { human: f.format(d), ymd: parts };
}

/** Radica una PQR: número de radicado con fecha y hora, registro y copia por correo (Ley 1480, art. 50 lit. g). */
export async function POST(req: NextRequest) {
  if (!pqrAvailable()) return NextResponse.json({ error: "El formulario aún no está activo. Escríbenos por WhatsApp." }, { status: 503 });

  if (isStoreConfigured()) {
    const n = await incrWithTTL(`rl:pqr:${clientIp(req.headers)}`, 3600).catch(() => 0);
    if (n > 8) return NextResponse.json({ error: "Demasiadas solicitudes. Intenta más tarde." }, { status: 429 });
  }

  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const s = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  if (s(b.website, 50)) return NextResponse.json({ ok: true }); // trampa para bots
  const type = s(b.type, 30);
  const name = s(b.name, 100);
  const email = s(b.email, 120).toLowerCase();
  const phone = s(b.phone, 20);
  const order = s(b.order, 40);
  const message = s(b.message, 4000);
  if (!TYPES.includes(type as (typeof TYPES)[number])) return NextResponse.json({ error: "Elige el tipo de solicitud." }, { status: 400 });
  if (name.length < 3) return NextResponse.json({ error: "Escribe tu nombre." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return NextResponse.json({ error: "Revisa el correo electrónico." }, { status: 400 });
  if (message.length < 10) return NextResponse.json({ error: "Cuéntanos un poco más en el mensaje." }, { status: 400 });
  if (b.accepted !== true) return NextResponse.json({ error: "Debes autorizar el tratamiento de tus datos para radicar la solicitud." }, { status: 400 });

  const now = new Date();
  const { human, ymd } = bogotaStamp(now);
  const radicado = `PQR-${ymd}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
  const record = { radicado, type, name, email, phone, order, message, createdAt: now.toISOString(), status: "RADICADA" };

  try {
    if (isStoreConfigured()) {
      await setJSON(`pqr:${radicado}`, record);
      await pushToList("pqrs", radicado);
    }
    const detail = `<p style="font-size:14px;line-height:1.6"><b>Radicado:</b> ${esc(radicado)}<br><b>Fecha y hora:</b> ${esc(human)}<br><b>Tipo:</b> ${esc(type)}${order ? `<br><b>Pedido:</b> ${esc(order)}` : ""}</p>
<p style="font-size:14px;line-height:1.6"><b>${esc(name)}</b> · ${esc(email)} · ${esc(phone)}</p>
<p style="font-size:14px;line-height:1.6;white-space:pre-wrap;background:#f4f6f8;padding:12px;border-radius:8px">${esc(message)}</p>`;
    await sendEmail({ to: TEAM_EMAIL, replyTo: email, idempotencyKey: `pqr-team-${radicado}`, subject: `${type} · ${radicado} · ${name}`, html: emailLayout(`Nueva PQR: ${type}`, `<p style="font-size:14px;color:#8a1c1c">Responder a más tardar en 15 días hábiles.</p>${detail}`) });
    await sendEmail({
      to: email,
      replyTo: COMPANY.email ?? undefined,
      idempotencyKey: `pqr-customer-${radicado}`,
      subject: `Recibimos tu solicitud · radicado ${radicado}`,
      html: emailLayout("Recibimos tu solicitud", `<p style="font-size:15px;line-height:1.6">Hola ${esc(name.split(" ")[0])}, quedó radicada con el número <b>${esc(radicado)}</b> el ${esc(human)}. Te responderemos dentro de los quince (15) días hábiles siguientes. Guarda este correo para hacer seguimiento.</p>${detail}`),
    });
  } catch (err) {
    console.error("Error radicando PQR", radicado, err);
    return NextResponse.json({ error: "No pudimos radicar la solicitud. Intenta de nuevo o escríbenos por WhatsApp." }, { status: 500 });
  }

  return NextResponse.json({ radicado, fecha: human });
}
