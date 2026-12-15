import sizes from "@/data/image-sizes.json";
import quality from "@/data/image-quality.json";

const SIZES = sizes as unknown as Record<string, [number, number]>;
const QUALITY = quality as unknown as Record<string, number>;

/** Ancho y alto reales de una foto de producto (si la conocemos). */
export function imageSize(src: string | null | undefined): [number, number] | null {
  if (!src) return null;
  return SIZES[src] ?? null;
}

/** Puntaje 0–100 de la foto (resolución, nitidez y fondo blanco limpio), para elegir cuál mostrar en grande. */
export function imageQuality(src: string | null | undefined): number {
  if (!src) return 0;
  return QUALITY[src] ?? 0;
}
