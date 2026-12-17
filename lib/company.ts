/**
 * Datos legales y operativos de Industrias FECMO.
 *
 * Los campos en `null` los debe confirmar FECMO (ver el documento de pendientes para Paola).
 * Mientras falte alguno obligatorio, las páginas legales no se enlazan ni se indexan
 * y el pago en línea sigue apagado: nunca se publica un dato inventado.
 */
export const COMPANY = {
  brand: "Industrias FECMO",
  /** Razón social tal como aparece en el RUT / Cámara de Comercio. */
  legalName: null as string | null,
  /** NIT con dígito de verificación, ej. "900.123.456-7". */
  nit: null as string | null,
  address: "Cra 19a #17-24",
  city: "Armenia",
  region: "Quindío",
  country: "CO",
  whatsapp: "573175882755",
  phoneDisplay: "+57 317 588 2755",
  /** Correo donde llegan pedidos, PQR y solicitudes de datos personales. */
  email: null as string | null,
  /** Horario de atención al cliente. */
  hours: "lunes a sábado, de 8:00 a. m. a 5:00 p. m.",
  /** Días hábiles de fabricación + despacho que se informan antes de pagar (Ley 1480, art. 50 lit. h). */
  deliveryBusinessDays: null as number | null,
  /** Meses de garantía de los equipos fabricados por FECMO (si no se informa, la ley fija 1 año). */
  warrantyMonths: null as number | null,
  /** ¿Los precios publicados incluyen IVA? */
  pricesIncludeVat: null as boolean | null,
  /** Qué no cubre la garantía (uso indebido, instalación por terceros, etc.). */
  warrantyExclusions: null as string[] | null,
  /** Quién paga el envío y cómo se calcula. */
  shippingPolicy: null as string | null,
  /** Fecha de entrada en vigencia de las políticas (AAAA-MM-DD). */
  policiesDate: null as string | null,
  instagram: "https://instagram.com/industrias.fecmo",
  facebook: "https://facebook.com/industrias.fecmo",
};

const REQUIRED_FOR_LEGAL = ["legalName", "nit", "email", "deliveryBusinessDays", "warrantyMonths", "shippingPolicy", "pricesIncludeVat", "policiesDate"] as const;

const FIELD_LABELS: Record<(typeof REQUIRED_FOR_LEGAL)[number], string> = {
  legalName: "razón social",
  nit: "NIT",
  email: "correo de atención",
  deliveryBusinessDays: "tiempo de fabricación y despacho",
  warrantyMonths: "meses de garantía",
  shippingPolicy: "política de envío",
  pricesIncludeVat: "si los precios incluyen IVA",
  policiesDate: "fecha de vigencia",
};

/** Campos obligatorios que todavía faltan para publicar las políticas (en palabras). */
export function missingCompanyFields(): string[] {
  return REQUIRED_FOR_LEGAL.filter((k) => COMPANY[k] == null || COMPANY[k] === "").map((k) => FIELD_LABELS[k]);
}

/** Las políticas solo se publican cuando todos los datos obligatorios están completos. */
export function isLegalReady(): boolean {
  return missingCompanyFields().length === 0;
}

/**
 * Dominio oficial. Va fijo a propósito: en Vercel NEXT_PUBLIC_SITE_URL apunta a fecmo.vercel.app, y usarlo
 * le diría a Google que la web oficial es la de Vercel (canónicas y sitemap). Solo se cambia con CANONICAL_SITE_URL.
 */
export const SITE_URL = (process.env.CANONICAL_SITE_URL ?? "https://www.industriasfecmo.com").replace(/\/$/, "");
