import { createHash } from "crypto";
process.env.WOMPI_EVENTS_SECRET = "test_events_123";
process.env.WOMPI_INTEGRITY_SECRET = "test_integrity_456";
const { buildOrderLines } = await import("@/lib/orders");
const { isValidWompiEvent, buildWompiSignature, paymentsStatus } = await import("@/lib/wompi");
const { parseCustomer } = await import("@/lib/validate");
const products = (await import("@/data/products.json")).default as any[];
const priced = products.find((p) => p.price);
const unpriced = products.find((p) => p.price == null);
let ok = 0, fail = 0;
const t = (name: string, cond: boolean) => { cond ? ok++ : fail++; console.log(cond ? "✓" : "✗", name); };

const r1: any = buildOrderLines([{ productId: priced.id, quantity: 2, price: 1, totalPrice: 1 }]);
t("ignora el precio que manda el navegador", r1.lines?.[0].subtotal === priced.price * 2);
t("rechaza producto sin precio", "error" in (buildOrderLines([{ productId: unpriced.id, quantity: 1 }]) as any));
t("rechaza id inexistente", "error" in (buildOrderLines([{ productId: "x", quantity: 1 }]) as any));
t("rechaza cantidad 0", "error" in (buildOrderLines([{ productId: priced.id, quantity: 0 }]) as any));
t("rechaza cantidad decimal", "error" in (buildOrderLines([{ productId: priced.id, quantity: 1.5 }]) as any));
t("rechaza cantidad 999", "error" in (buildOrderLines([{ productId: priced.id, quantity: 999 }]) as any));
t("suma duplicados y limita a 20", "error" in (buildOrderLines([{ productId: priced.id, quantity: 15 }, { productId: priced.id, quantity: 10 }]) as any));
t("carrito vacío", "error" in (buildOrderLines([]) as any));

const sig = buildWompiSignature("REF1", 100000, "COP");
t("firma de integridad = sha256(ref+monto+moneda+secreto)", sig === createHash("sha256").update("REF1100000COPtest_integrity_456").digest("hex"));

const data = { transaction: { id: "1234-1610641025-49201", status: "APPROVED", amount_in_cents: 4490000 } };
const ts = 1530291411;
const checksum = createHash("sha256").update("1234-1610641025-49201APPROVED4490000" + ts + "test_events_123").digest("hex");
const ev: any = { event: "transaction.updated", data, sent_at: "2018-07-20T16:45:05.000Z", timestamp: ts, signature: { properties: ["transaction.id", "transaction.status", "transaction.amount_in_cents"], checksum } };
t("evento con firma correcta es válido", isValidWompiEvent(ev));
t("evento con monto alterado es inválido", !isValidWompiEvent({ ...ev, data: { transaction: { ...data.transaction, amount_in_cents: 100 } } }));
t("evento con checksum falso es inválido", !isValidWompiEvent({ ...ev, signature: { ...ev.signature, checksum: "0".repeat(64) } }));
t("usa timestamp (no sent_at)", !isValidWompiEvent({ ...ev, timestamp: 1 }));

t("cliente válido", "customer" in (parseCustomer({ fullName: "Ana Pérez", email: "ana@x.co", phone: "317 588 2755", legalIdType: "CC", legalId: "1094.123.456", address: "Calle 1 # 2-3", city: "Armenia", region: "Quindío" }) as any));
t("correo inválido", "error" in (parseCustomer({ fullName: "Ana Pérez", email: "ana@", phone: "3175882755", legalIdType: "CC", legalId: "1094123456", address: "Calle 1 # 2-3", city: "Armenia", region: "Quindío" }) as any));
const st = paymentsStatus();
t("pago apagado mientras falten datos", !st.enabled);
console.log("faltan:", st.missing.join(", "));
console.log(`\n${ok} correctas, ${fail} fallidas`);
