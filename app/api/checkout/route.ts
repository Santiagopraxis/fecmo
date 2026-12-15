import { NextRequest, NextResponse } from "next/server";
import { SITE_URL } from "@/lib/company";
import { buildOrderLines, notifyOrderCreated, saveOrder, type Order } from "@/lib/orders";
import { incrWithTTL, isStoreConfigured } from "@/lib/store";
import { clientIp, parseCustomer } from "@/lib/validate";
import { buildWompiCheckoutUrl, buildWompiReference, buildWompiSignature, paymentsStatus } from "@/lib/wompi";

export const dynamic = "force-dynamic";

/**
 * Crea el pedido y devuelve la URL de pago de Wompi.
 * El total se calcula aquí con los precios del catálogo; el navegador solo manda ids y cantidades.
 */
export async function POST(req: NextRequest) {
  const status = paymentsStatus();
  if (!status.enabled) {
    return NextResponse.json({ error: "El pago en línea aún no está activo.", missing: status.missing }, { status: 503 });
  }

  if (isStoreConfigured()) {
    const n = await incrWithTTL(`rl:checkout:${clientIp(req.headers)}`, 600).catch(() => 0);
    if (n > 15) return NextResponse.json({ error: "Demasiados intentos. Espera unos minutos y vuelve a intentar." }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  if (body.acceptedTerms !== true) {
    return NextResponse.json({ error: "Debes aceptar los términos y la política de datos." }, { status: 400 });
  }
  const parsedLines = buildOrderLines(body.items);
  if ("error" in parsedLines) return NextResponse.json({ error: parsedLines.error }, { status: 400 });
  const parsedCustomer = parseCustomer(body.customer);
  if ("error" in parsedCustomer) return NextResponse.json({ error: parsedCustomer.error }, { status: 400 });

  const totalInCents = parsedLines.lines.reduce((s, l) => s + l.subtotal, 0) * 100;
  const reference = buildWompiReference();
  const now = new Date().toISOString();
  const order: Order = {
    reference,
    status: "PENDING",
    createdAt: now,
    updatedAt: now,
    lines: parsedLines.lines,
    totalInCents,
    customer: parsedCustomer.customer,
  };

  try {
    await saveOrder(order);
    await notifyOrderCreated(order);
  } catch (err) {
    console.error("No se pudo registrar el pedido", reference, err);
    return NextResponse.json({ error: "No pudimos registrar el pedido. Intenta de nuevo o escríbenos por WhatsApp." }, { status: 500 });
  }

  const checkoutUrl = buildWompiCheckoutUrl({
    reference,
    amountInCents: totalInCents,
    signature: buildWompiSignature(reference, totalInCents),
    redirectUrl: `${SITE_URL}/checkout/confirmacion`,
    customer: parsedCustomer.customer,
  });

  return NextResponse.json({ checkoutUrl, reference, total: totalInCents / 100 });
}
