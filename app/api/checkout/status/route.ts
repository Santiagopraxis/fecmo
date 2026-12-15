import { NextRequest, NextResponse } from "next/server";
import { fetchTransaction } from "@/lib/wompi";

export const dynamic = "force-dynamic";

/** Estado real de una transacción, consultado a Wompi (la redirección sola no prueba que se pagó). */
export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id") ?? "";
  const t = await fetchTransaction(id).catch(() => null);
  if (!t) return NextResponse.json({ error: "No encontramos esa transacción." }, { status: 404 });
  return NextResponse.json(
    { status: t.status, reference: t.reference, amount: t.amount_in_cents / 100, method: t.payment_method_type ?? null },
    { headers: { "Cache-Control": "no-store" } },
  );
}
