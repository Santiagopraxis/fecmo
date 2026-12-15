import type React from "react";
import { ProductShot } from "@/components/products/ProductShot";
import { Breadcrumbs, type Crumb } from "@/components/site/PageIntro";
import { LineReveal, RevealImage } from "@/components/site/Motion";
import { Reveal } from "@/components/site/Reveal";

/** Encabezado de colección: foto de ambiente a pantalla completa, o el equipo en grande sobre blanco. */
export function CollectionHero({
  crumbs,
  label,
  title,
  lead,
  image,
  productImage,
}: {
  crumbs: Crumb[];
  label: string;
  title: string;
  lead: string;
  image?: string;
  productImage?: string | null;
}) {
  const chars = Math.max(...title.split(/\s+/).map((w) => w.length));
  const fit = { "--chars": chars } as React.CSSProperties;

  if (image) {
    return (
      <header className="relative isolate flex h-[82svh] min-h-[560px] items-end overflow-hidden text-white">
        <RevealImage src={image} sizes="(orientation: portrait) 220vw, 100vw" priority className="absolute inset-0 -z-20" parallax={8} />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-navy-dark/90 via-brand-navy-dark/25 to-brand-navy-dark/20" />
        <div className="w-full px-5 pb-14 sm:px-8 sm:pb-16 lg:px-12">
          <Breadcrumbs items={crumbs} light />
          <p className="lbl mt-6 text-white/75">{label}</p>
          <LineReveal as="h1" immediate delay={0.4} lines={[title]} className="t-giant t-photo t-fit mt-3 text-white" style={fit} />
          <Reveal delay={0.3} y={14}>
            <p className="mt-4 max-w-[40ch] text-[15px] leading-snug text-white/80">{lead}</p>
          </Reveal>
        </div>
      </header>
    );
  }

  return (
    <header className="relative overflow-hidden bg-white pt-28">
      <div className="wrap grid min-h-[64svh] grid-cols-1 items-end gap-10 pb-12 lg:grid-cols-12">
        <div className="lg:col-span-6 lg:pb-10">
          <Breadcrumbs items={crumbs} />
          <p className="lbl mt-10 text-ink-3">{label}</p>
          <LineReveal as="h1" immediate delay={0.4} lines={[title]} className="t-giant t-fit t-fit-half mt-3 text-brand-navy-dark" style={fit} />
          <Reveal delay={0.3} y={14}>
            <p className="mt-5 max-w-md text-[16.5px] leading-relaxed text-ink-2">{lead}</p>
          </Reveal>
        </div>
        {productImage && (
          <Reveal delay={0.35} y={40} className="relative aspect-[4/3] w-full lg:col-span-6">
            <ProductShot src={productImage} alt="" priority sizes="(max-width: 1024px) 100vw, 50vw" pad="4%" maxScale={1.25} />
          </Reveal>
        )}
      </div>
    </header>
  );
}
