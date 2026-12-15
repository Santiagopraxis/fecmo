import { createHash, timingSafeEqual } from "crypto";
import { COMPANY, isLegalReady } from "@/lib/company";
import { isEmailConfigured } from "@/lib/email";
import { isStoreConfigured } from "@/lib/store";

/**
 * Integración con Wompi (Web Checkout). Documentación: https://docs.wompi.co/docs/colombia/widget-checkout-web/
 * Variables: NEXT_PUBLIC_WOMPI_PUBLIC_KEY (pub_test_… o pub_prod_…), WOMPI_INTEGRITY_SECRET, WOMPI_EVENTS_SECRET.
 */
const PUBLIC_KEY = process.env.NEXT_PUBLIC_WOMPI_PUBLIC_KEY ?? "";

export function isWompiConfigured(): boolean {
  return Boolean(PUBLIC_KEY && process.env.WOMPI_INTEGRITY_SECRET && process.env.WOMPI_EVENTS_SECRET);
}

export function isSandbox(): boolean {
  return PUBLIC_KEY.startsWith("pub_test_");
}

export function wompiApiBase(): string {
  return isSandbox() ? "https://sandbox.wompi.co/v1" : "https://production.wompi.co/v1";
}

/**
 * El pago en línea solo se enciende cuando todo lo necesario está listo:
 * llaves de Wompi, políticas publicadas y algún lugar donde quede el pedido (base de datos o correo).
 * Así nunca se cobra un pedido que FECMO no pueda ver.
 */
export function paymentsStatus(): { enabled: boolean; missing: string[] } {
  const missing: string[] = [];
  if (!isWompiConfigured()) missing.push("llaves de Wompi");
  if (!isLegalReady()) missing.push("datos legales de la empresa");
  // El cobro usa el precio publicado tal cual: solo es correcto si ese precio ya incluye IVA.
  if (COMPANY.pricesIncludeVat !== true) missing.push("confirmar que los precios publicados incluyen IVA");
  if (!isStoreConfigured() && !isEmailConfigured()) missing.push("registro de pedidos (base de datos o correo)");
  return { enabled: missing.length === 0, missing };
}

export function buildWompiReference(): string {
  const d = new Date();
  const ymd = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}`;
  return `FECMO-${ymd}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

/** Firma de integridad: SHA256(referencia + montoEnCentavos + moneda + secretoDeIntegridad). */
export function buildWompiSignature(reference: string, amountInCents: number, currency = "COP"): string {
  const secret = process.env.WOMPI_INTEGRITY_SECRET ?? "";
  return createHash("sha256").update(`${reference}${amountInCents}${currency}${secret}`).digest("hex");
}

export type WompiCustomer = {
  email: string;
  fullName: string;
  phone: string;
  legalId: string;
  legalIdType: "CC" | "CE" | "NIT" | "PP";
  address: string;
  city: string;
  region: string;
};

export function buildWompiCheckoutUrl(params: {
  reference: string;
  amountInCents: number;
  signature: string;
  redirectUrl: string;
  customer: WompiCustomer;
}): string {
  const c = params.customer;
  const search = new URLSearchParams({
    "public-key": PUBLIC_KEY,
    currency: "COP",
    "amount-in-cents": String(params.amountInCents),
    reference: params.reference,
    "signature:integrity": params.signature,
    "redirect-url": params.redirectUrl,
    "customer-data:email": c.email,
    "customer-data:full-name": c.fullName,
    "customer-data:phone-number": c.phone,
    "customer-data:legal-id": c.legalId,
    "customer-data:legal-id-type": c.legalIdType,
    "shipping-address:address-line-1": c.address,
    "shipping-address:city": c.city,
    "shipping-address:region": c.region,
    "shipping-address:country": "CO",
    "shipping-address:phone-number": c.phone,
  });
  return `https://checkout.wompi.co/p/?${search.toString()}`;
}

export type WompiTransaction = {
  id: string;
  status: "APPROVED" | "DECLINED" | "VOIDED" | "ERROR" | "PENDING";
  reference: string;
  amount_in_cents: number;
  currency: string;
  payment_method_type?: string;
  customer_email?: string;
  status_message?: string | null;
};

/** Consulta el estado real de una transacción en Wompi (no se confía en la redirección). */
export async function fetchTransaction(id: string): Promise<WompiTransaction | null> {
  if (!/^[\w-]{6,64}$/.test(id)) return null;
  const res = await fetch(`${wompiApiBase()}/transactions/${encodeURIComponent(id)}`, { cache: "no-store" });
  if (!res.ok) return null;
  const json = (await res.json()) as { data?: WompiTransaction };
  return json.data ?? null;
}

export type WompiEvent = {
  event: string;
  data: Record<string, unknown>;
  sent_at: string;
  timestamp: number;
  signature: { checksum: string; properties: string[] };
};

function getByPath(obj: Record<string, unknown>, path: string): unknown {
  return path.split(".").reduce<unknown>((acc, key) => (acc && typeof acc === "object" ? (acc as Record<string, unknown>)[key] : undefined), obj);
}

/**
 * Verifica el checksum de un evento según la documentación de Wompi:
 * valores de `signature.properties` (rutas dentro de `data`) + `timestamp` (entero UNIX) + secreto de eventos, en SHA256.
 */
export function isValidWompiEvent(event: WompiEvent, headerChecksum?: string | null): boolean {
  const secret = process.env.WOMPI_EVENTS_SECRET;
  if (!secret || !event?.signature?.properties || event.timestamp == null) return false;
  const concatenated = event.signature.properties.map((p) => String(getByPath(event.data, p) ?? "")).join("") + String(event.timestamp) + secret;
  const expected = createHash("sha256").update(concatenated).digest("hex");
  const given = (headerChecksum || event.signature.checksum || "").toLowerCase();
  if (given.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(expected), Buffer.from(given));
}
