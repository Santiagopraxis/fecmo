import sizes from "@/data/image-sizes.json";

const SIZES = sizes as unknown as Record<string, [number, number]>;

/** Ancho y alto reales de una foto de producto (si la conocemos). */
export function imageSize(src: string | null | undefined): [number, number] | null {
  if (!src) return null;
  return SIZES[src] ?? null;
}

/** Lado mayor de la foto, para comparar calidad entre fotos. */
export function imageQuality(src: string | null | undefined): number {
  const s = imageSize(src);
  return s ? Math.max(s[0], s[1]) : 0;
}
