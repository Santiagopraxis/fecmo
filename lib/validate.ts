import type { WompiCustomer } from "@/lib/wompi";

const DOC_TYPES = ["CC", "CE", "NIT", "PP"] as const;

function str(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().replace(/\s+/g, " ").slice(0, max) : "";
}

/** Valida y limpia los datos del comprador. Devuelve el primer error en lenguaje claro. */
export function parseCustomer(raw: unknown): { customer: WompiCustomer } | { error: string } {
  const r = (raw ?? {}) as Record<string, unknown>;
  const fullName = str(r.fullName, 100);
  const email = str(r.email, 120).toLowerCase();
  const phone = str(r.phone, 20).replace(/[^\d]/g, "");
  const legalIdType = str(r.legalIdType, 4).toUpperCase() as WompiCustomer["legalIdType"];
  const legalId = str(r.legalId, 20).replace(/[^\dA-Za-z]/g, "");
  const address = str(r.address, 150);
  const city = str(r.city, 60);
  const region = str(r.region, 60);

  if (fullName.length < 3) return { error: "Escribe tu nombre completo." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { error: "Revisa el correo electrónico." };
  if (phone.length < 7 || phone.length > 15) return { error: "Revisa el número de teléfono." };
  if (!DOC_TYPES.includes(legalIdType)) return { error: "Elige el tipo de documento." };
  if (legalId.length < 5) return { error: "Revisa el número de documento." };
  if (address.length < 5) return { error: "Escribe la dirección de entrega." };
  if (city.length < 2) return { error: "Escribe la ciudad." };
  if (region.length < 2) return { error: "Escribe el departamento." };
  return { customer: { fullName, email, phone, legalIdType, legalId, address, city, region } };
}

export function clientIp(headers: Headers): string {
  return (headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || headers.get("x-real-ip") || "desconocida";
}
