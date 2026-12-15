import Link from "next/link";
import { RevealImage, LineReveal } from "@/components/site/Motion";
import { Reveal } from "@/components/site/Reveal";

/** Foto a toda la pantalla con etiqueta, titular y botones, como las campañas de las casas de lujo. */
export function FullBleed({
  image,
  position,
  label,
  title,
  text,
  cta,
  secondary,
  height = "h-[100svh] min-h-[620px]",
  align = "center",
  shade = 0.35,
  priority = false,
}: {
  image: string;
  position?: string;
  label?: string;
  title: string[];
  text?: string;
  cta?: { href: string; label: string; external?: boolean };
  secondary?: { href: string; label: string; external?: boolean };
  height?: string;
  align?: "center" | "bottom-left";
  shade?: number;
  priority?: boolean;
}) {
  const isCenter = align === "center";
  const btn = (b: { href: string; label: string; external?: boolean }, cls: string) =>
    b.external ? (
      <a href={b.href} target="_blank" rel="noopener noreferrer" className={cls}>
        {b.label}
      </a>
    ) : (
      <Link href={b.href} className={cls}>
        {b.label}
      </Link>
    );

  return (
    <section className={`relative isolate flex overflow-hidden text-white ${height} ${isCenter ? "items-center justify-center text-center" : "items-end"}`}>
      <RevealImage src={image} sizes="(orientation: portrait) 220vw, 100vw" position={position} priority={priority} className="absolute inset-0 -z-20" parallax={10} />
      <div
        className="absolute inset-0 -z-10"
        style={{
          background: isCenter
            ? `rgba(6,44,71,${shade})`
            : `linear-gradient(to top, rgba(6,44,71,${shade + 0.45}) 0%, rgba(6,44,71,${shade}) 40%, rgba(6,44,71,0) 75%)`,
        }}
      />
      <div className={isCenter ? "px-6" : "w-full px-5 pb-14 sm:px-8 sm:pb-16 lg:px-12"}>
        {label && (
          <Reveal y={14}>
            <p className="lbl text-white/80">{label}</p>
          </Reveal>
        )}
        <LineReveal lines={title} className={`t-giant t-photo mt-3 text-white ${isCenter ? "mx-auto" : "max-w-[16ch]"}`} />
        {text && (
          <Reveal delay={0.15} y={16}>
            <p className={`mt-5 max-w-[34ch] text-[15px] leading-snug text-white/85 ${isCenter ? "mx-auto" : ""}`}>{text}</p>
          </Reveal>
        )}
        {(cta || secondary) && (
          <Reveal delay={0.25} y={16} className={`mt-6 flex flex-wrap gap-3 ${isCenter ? "justify-center" : ""}`}>
            {cta && btn(cta, "btn-lux btn-lux-white")}
            {secondary && btn(secondary, "btn-lux btn-lux-ghost")}
          </Reveal>
        )}
      </div>
    </section>
  );
}
