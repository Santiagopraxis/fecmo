import { getAllProducts, formatCOP } from "@/lib/products";
import { prettyTitle } from "@/lib/format";
import { COMPANY, SITE_URL } from "@/lib/company";
import { emailLayout, esc, isEmailConfigured, sendEmail, TEAM_EMAIL } from "@/lib/email";
import { exists, getJSON, isStoreConfigured, pushToList, setJSON, setWithTTL } from "@/lib/store";
import type { WompiCustomer } from "@/lib/wompi";

export const MAX_QTY = 20;

export type OrderLine = { productId: string; title: string; url: string; quantity: number; unitPrice: number; subtotal: number };
export type OrderStatus = "PENDING" | "APPROVED" | "DECLINED" | "VOIDED" | "ERROR";

export type Order = {
  reference: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  lines: OrderLine[];
  totalInCents: number;
  customer: WompiCustomer;
  transactionId?: string;
  paymentMethod?: string;
};

/**
 * Arma el pedido con los precios del catálogo del servidor.
 * Lo que mande el navegador (precio, total, título) se ignora: solo se aceptan id y cantidad.
 */
export function buildOrderLines(input: unknown): { lines: OrderLine[] } | { error: string } {
  if (!Array.isArray(input) || input.length === 0) return { error: "El carrito está vacío." };
  if (input.length > 30) return { error: "Demasiados productos en un solo pedido." };
  const byId = new Map(getAllProducts().map((p) => [p.id, p]));
  const merged = new Map<string, number>();
  for (const raw of input) {
    const id = typeof raw?.productId === "string" ? raw.productId : "";
    const qty = Number(raw?.quantity);
    if (!byId.has(id)) return { error: "Uno de los productos ya no está disponible. Actualiza tu carrito." };
    if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) return { error: `La cantidad por producto debe estar entre 1 y ${MAX_QTY}.` };
    merged.set(id, (merged.get(id) ?? 0) + qty);
  }
  const lines: OrderLine[] = [];
  for (const [id, quantity] of merged) {
    const p = byId.get(id)!;
    if (p.price == null || p.price <= 0) return { error: `"${prettyTitle(p.title)}" se vende por cotización. Escríbenos por WhatsApp para ese equipo.` };
    if (quantity > MAX_QTY) return { error: `La cantidad por producto debe estar entre 1 y ${MAX_QTY}.` };
    lines.push({
      productId: id,
      title: prettyTitle(p.title),
      url: `${SITE_URL}/productos/${p.categorySlug}/${p.slug}`,
      quantity,
      unitPrice: p.price,
      subtotal: p.price * quantity,
    });
  }
  return { lines };
}

export async function saveOrder(order: Order): Promise<void> {
  if (!isStoreConfigured()) return;
  await setJSON(`order:${order.reference}`, order);
  await pushToList("orders", order.reference);
}

export async function getOrder(reference: string): Promise<Order | null> {
  if (!isStoreConfigured()) return null;
  return getJSON<Order>(`order:${reference}`);
}

function linesTable(lines: OrderLine[], totalInCents: number): string {
  const rows = lines
    .map(
      (l) =>
        `<tr><td style="padding:8px 0;border-bottom:1px solid #e3e8ec"><a href="${esc(l.url)}" style="color:#062C47">${esc(l.title)}</a></td><td style="padding:8px;border-bottom:1px solid #e3e8ec;text-align:center">${l.quantity}</td><td style="padding:8px 0;border-bottom:1px solid #e3e8ec;text-align:right">${esc(formatCOP(l.subtotal))}</td></tr>`,
    )
    .join("");
  return `<table width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;margin:12px 0 4px"><tr style="color:#5b6b78;font-size:12px"><td>Equipo</td><td style="text-align:center">Cant.</td><td style="text-align:right">Subtotal</td></tr>${rows}<tr><td colspan="2" style="padding:12px 0;font-weight:bold">Total</td><td style="padding:12px 0;text-align:right;font-weight:bold">${esc(formatCOP(totalInCents / 100))}</td></tr></table>`;
}

function customerBlock(c: WompiCustomer): string {
  return `<p style="font-size:14px;line-height:1.6;margin:12px 0">
<b>${esc(c.fullName)}</b> · ${esc(c.legalIdType)} ${esc(c.legalId)}<br>
${esc(c.email)} · ${esc(c.phone)}<br>
${esc(c.address)}, ${esc(c.city)}, ${esc(c.region)}</p>`;
}

/** Aviso al equipo de FECMO apenas se crea el pedido (antes de pagar). Si no hay base de datos, este correo es el registro. */
export async function notifyOrderCreated(order: Order): Promise<void> {
  if (!isEmailConfigured()) return;
  await sendEmail({
    to: TEAM_EMAIL,
    replyTo: order.customer.email,
    idempotencyKey: `created-${order.reference}`,
    subject: `Pedido web ${order.reference} · esperando pago · ${formatCOP(order.totalInCents / 100)}`,
    html: emailLayout(
      "Nuevo pedido en la web (aún sin pagar)",
      `<p style="font-size:14px;color:#5b6b78">Referencia <b>${esc(order.reference)}</b>. Te llegará otro correo cuando Wompi confirme el pago.</p>${customerBlock(order.customer)}${linesTable(order.lines, order.totalInCents)}`,
    ),
  });
}

/**
 * Cambia el estado del pedido una sola vez por transacción y avisa al equipo y al cliente.
 * Si Wompi manda el mismo evento dos veces, el segundo no hace nada.
 */
export async function applyPaymentResult(t: {
  id: string;
  status: OrderStatus;
  reference: string;
  amountInCents: number;
  paymentMethod?: string;
  customerEmail?: string;
}): Promise<{ handled: boolean; note?: string }> {
  const doneKey = `tx:${t.id}:${t.status}`;
  if (isStoreConfigured() && (await exists(doneKey))) return { handled: false, note: "evento repetido" };

  const order = await getOrder(t.reference);
  const amountOk = order ? order.totalInCents === t.amountInCents : true;
  if (order) {
    order.status = amountOk ? t.status : "ERROR";
    order.transactionId = t.id;
    order.paymentMethod = t.paymentMethod;
    order.updatedAt = new Date().toISOString();
    await saveOrder(order);
  }

  const money = formatCOP(t.amountInCents / 100);
  const warning = !amountOk
    ? `<p style="background:#fde8e8;padding:12px;border-radius:8px;color:#8a1c1c"><b>Atención:</b> el monto pagado (${esc(money)}) no coincide con el total del pedido (${esc(formatCOP((order?.totalInCents ?? 0) / 100))}). No despaches hasta revisar en Wompi.</p>`
    : "";
  const detail = order ? `${customerBlock(order.customer)}${linesTable(order.lines, order.totalInCents)}` : `<p style="font-size:14px">No encontramos el detalle del pedido en la base de datos; revisa el correo "esperando pago" con la misma referencia.</p>`;

  if (t.status === "APPROVED") {
    await sendEmail({
      to: TEAM_EMAIL,
      idempotencyKey: `team-${t.id}-${t.status}`,
      replyTo: order?.customer.email ?? t.customerEmail,
      subject: `${amountOk ? "✅ Pago aprobado" : "⚠️ Revisar pago"} · ${t.reference} · ${money}`,
      html: emailLayout(
        amountOk ? "Pago aprobado: hay que alistar y despachar" : "Pago con diferencia de monto",
        `${warning}<p style="font-size:14px">Transacción Wompi <b>${esc(t.id)}</b> · ${esc(t.paymentMethod ?? "")}</p>${detail}`,
      ),
    });
    const customerEmail = order?.customer.email ?? t.customerEmail;
    if (customerEmail && amountOk) {
      const days = COMPANY.deliveryBusinessDays;
      await sendEmail({
        to: customerEmail,
        idempotencyKey: `customer-${t.id}-${t.status}`,
        replyTo: COMPANY.email ?? undefined,
        subject: `Recibimos tu pago · pedido ${t.reference}`,
        html: emailLayout(
          "¡Gracias por tu compra!",
          `<p style="font-size:15px;line-height:1.6">Hola ${esc(order?.customer.fullName.split(" ")[0] ?? "")}, tu pago de <b>${esc(money)}</b> fue aprobado. Tu número de pedido es <b>${esc(t.reference)}</b>.</p>
${order ? linesTable(order.lines, order.totalInCents) : ""}
<p style="font-size:15px;line-height:1.6">${days ? `El tiempo de alistamiento y despacho es de hasta <b>${days} días hábiles</b>. ` : ""}Te escribiremos por WhatsApp para coordinar la entrega. Si tienes dudas, responde este correo o escríbenos al ${esc(COMPANY.phoneDisplay)}.</p>`,
        ),
      });
    }
  } else if (t.status !== "PENDING") {
    await sendEmail({
      to: TEAM_EMAIL,
      idempotencyKey: `team-${t.id}-${t.status}`,
      subject: `Pago ${t.status === "DECLINED" ? "rechazado" : t.status === "VOIDED" ? "anulado" : "con error"} · ${t.reference} · ${money}`,
      html: emailLayout("Pago no completado", `<p style="font-size:14px">Puede valer la pena contactar al cliente para ayudarle a terminar la compra.</p>${detail}`),
    });
  }
  // Se marca como procesado al final: si algo falla antes, Wompi reintenta y se vuelve a procesar.
  if (isStoreConfigured()) await setWithTTL(doneKey, "1", 60 * 60 * 24 * 30);
  return { handled: true };
}
