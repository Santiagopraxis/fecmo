import Image from "next/image";
import { imageSize } from "@/lib/images";

/**
 * Foto de producto centrada sobre blanco que nunca se agranda más allá de su resolución real
 * (máx. `maxScale` veces), para que las fotos pequeñas no se vean pixeladas.
 */
export function ProductShot({
  src,
  alt,
  sizes,
  priority = false,
  pad = "11%",
  maxScale = 1.35,
  className = "",
  imgClassName = "",
}: {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  pad?: string;
  maxScale?: number;
  className?: string;
  imgClassName?: string;
}) {
  const size = imageSize(src);
  const box = size
    ? { width: `min(100%, ${Math.round(size[0] * maxScale)}px)`, maxHeight: `min(100%, ${Math.round(size[1] * maxScale)}px)`, aspectRatio: `${size[0]} / ${size[1]}` }
    : { width: "100%", height: "100%" };
  return (
    <span className={`absolute inset-0 flex items-center justify-center ${className}`} style={{ padding: pad }}>
      <span className="relative block max-h-full" style={box}>
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={`object-contain ${imgClassName}`} />
      </span>
    </span>
  );
}
