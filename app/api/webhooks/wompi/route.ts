import { NextRequest, NextResponse } from "next/server";
import { applyPaymentResult, type OrderStatus } from "@/lib/orders";
import { isValidWompiEvent, type WompiEvent } from "@/lib/wompi";

export const dynamic = "force-dynamic";

/**
 * Eventos de Wompi (configurar en el panel: Desarrolladores → URL de eventos → https://www.industriasfecmo.com/api/webhooks/wompi).
 * Wompi reintenta si no recibe 200, así que el procesamiento es idempotente.
 */
export async function POST(req: NextRequest) {
  let event: WompiEvent;
  try {
    event = (await req.json()) as WompiEvent;
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  if (!isValidWompiEvent(event, req.headers.get("x-event-checksum"))) {
    console.warn("Evento Wompi con firma inválida", event?.event);
    return NextResponse.json({ error: "Firma inválida" }, { status: 401 });
  }

  if (event.event === "transaction.updated") {
    const tx = (event.data as { transaction?: Record<string, unknown> }).transaction ?? {};
    try {
      await applyPaymentResult({
        id: String(tx.id ?? ""),
        status: String(tx.status ?? "ERROR") as OrderStatus,
        reference: String(tx.reference ?? ""),
        amountInCents: Number(tx.amount_in_cents ?? 0),
        paymentMethod: tx.payment_method_type ? String(tx.payment_method_type) : undefined,
        customerEmail: tx.customer_email ? String(tx.customer_email) : undefined,
      });
    } catch (err) {
      // Respondemos error para que Wompi reintente más tarde.
      console.error("Error procesando evento Wompi", tx.reference, err);
      return NextResponse.json({ error: "Error interno" }, { status: 500 });
    }
  }

  return NextResponse.json({ received: true });
}
