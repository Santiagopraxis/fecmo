import type { Product } from "@/lib/types";

const LOWER_WORDS = new Set(["de", "del", "la", "las", "el", "los", "en", "con", "para", "y", "o", "a", "al", "por"]);
const KEEP_UPPER = new Set(["FP", "TK", "HR", "CM", "KG", "LB", "V", "HP", "W", "BTU", "CC", "LT"]);

/** Tildes y erratas frecuentes en los datos del catálogo. */
const FIXES: Record<string, string> = {
  camara: "cámara", camaras: "cámaras", tunel: "túnel", bascula: "báscula", basculas: "básculas", cajon: "cajón",
  carbon: "carbón", electrica: "eléctrica", electricas: "eléctricas", electrico: "eléctrico", automatico: "automático",
  diametro: "diámetro", valvula: "válvula", valvulas: "válvulas", lampara: "lámpara", plastico: "plástico",
  jamon: "jamón", tazon: "tazón", teflon: "teflón", inalambrica: "inalámbrica", garantia: "garantía",
  estatica: "estática", fogon: "fogón", antiacido: "antiácido", infrarojos: "infrarrojos", inixidable: "inoxidable",
  temperatuta: "temperatura", auxuliar: "auxiliar", rrecolector: "recolector", lena: "leña", maiz: "maíz",
};

function fixWord(word: string): string {
  const m = word.match(/^([^A-Za-zÁÉÍÓÚÑáéíóúñ]*)([A-Za-zÁÉÍÓÚÑáéíóúñ]+)(.*)$/);
  if (!m) return word;
  const fixed = FIXES[m[2].toLowerCase()];
  if (!fixed) return word;
  const out = m[2] === m[2].toUpperCase() ? fixed.toUpperCase() : m[2][0] === m[2][0].toUpperCase() ? fixed[0].toUpperCase() + fixed.slice(1) : fixed;
  return m[1] + out + m[3];
}

export function fixAccents(text: string): string {
  return text.split(/(\s+)/).map(fixWord).join("");
}

/** "HORNO PANADERO" -> "Horno panadero"; conserva siglas como "TK 12" o "FP". */
export function prettyTitle(raw: string): string {
  const words = fixAccents(raw.trim()).split(/\s+/);
  // Algunos nombres del catálogo vienen cortados ("TUNEL PARA AREPAS CON 4 BANDAS DE")
  while (words.length > 1 && LOWER_WORDS.has(words[words.length - 1].toLowerCase())) words.pop();
  return words
    .map((word, i) => {
      const bare = word.replace(/[()]/g, "");
      if (KEEP_UPPER.has(bare.toUpperCase()) || /\d/.test(word)) return word.toUpperCase();
      const lower = word.toLocaleLowerCase("es-CO");
      if (i > 0 && LOWER_WORDS.has(lower)) return lower;
      if (i === 0) return lower.charAt(0).toLocaleUpperCase("es-CO") + lower.slice(1);
      return lower;
    })
    .join(" ")
    .replace(/\s+-\s+/g, " – ");
}

/** "ACERO INOXIDABLE 430, CALIBRE 22" -> "Acero inoxidable 430, calibre 22" */
export function prettySpec(raw: string): string {
  const lower = fixAccents(raw.trim()).toLocaleLowerCase("es-CO");
  const fixed = lower
    .replace(/\b(hr|fp|tk|v|hp|btu)\b/g, (m) => m.toUpperCase())
    .replace(/(\d)\s?cm\b/g, "$1 cm")
    .replace(/(\d)\s?kg\b/g, "$1 kg")
    // erratas del catálogo: "acero en acero inoxidable", "inoxidable430", "cal.18"
    .replace(/\bacero en acero\b/g, "acero")
    .replace(/([a-záéíóúñ]{4,})(\d)/g, "$1 $2")
    .replace(/\bcal\.(\d)/g, "cal. $1")
    .replace(/\s{2,}/g, " ");
  return fixed.charAt(0).toLocaleUpperCase("es-CO") + fixed.slice(1);
}

/** Etiqueta de especificación: "MEDIDAS GENERALES" -> "Medidas generales" */
export function prettyLabel(raw: string): string {
  const lower = raw.trim().toLocaleLowerCase("es-CO");
  return lower.charAt(0).toLocaleUpperCase("es-CO") + lower.slice(1);
}

const SUBTITLE_KEYS = ["CAPACIDAD", "ESPACIOS", "CAPACIDAD DE PRODUCTIVIDAD", "COMBUSTIBLE", "ENERGIA", "MOTOR", "MATERIALES"];

/** Un dato corto que diferencia productos con el mismo nombre (ej. 7 "Horno panadero"). */
export function productSubtitle(product: Product): string | null {
  for (const key of SUBTITLE_KEYS) {
    const value = product.specs[key];
    if (value && value.length < 60) return prettySpec(value);
  }
  const first = product.specs.MATERIALES;
  if (first) {
    const short = prettySpec(first).split(",")[0];
    return short.length > 48 ? `${short.slice(0, 46)}…` : short;
  }
  return null;
}

export function productHref(product: Pick<Product, "categorySlug" | "slug">): string {
  return `/productos/${product.categorySlug}/${product.slug}`;
}

/** Minúsculas y sin tildes, para comparar texto. */
export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9ñ\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
