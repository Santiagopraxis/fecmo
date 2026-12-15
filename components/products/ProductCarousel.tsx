"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/products/ProductCard";
import type { Product } from "@/lib/types";

/** Carrusel horizontal de productos con flechas y barra de avance. */
export function ProductCarousel({
  title,
  products,
  href,
  linkLabel = "Ver todo",
  badges,
  note,
}: {
  title: string;
  products: Product[];
  href?: string;
  linkLabel?: string;
  badges?: Record<string, string>;
  note?: React.ReactNode;
}) {
  const [ref, api] = useEmblaCarousel({ align: "start", dragFree: true, containScroll: "trimSnaps" });
  const [progress, setProgress] = useState(0);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const update = useCallback(() => {
    if (!api) return;
    setProgress(Math.max(0, Math.min(1, api.scrollProgress())));
    setCanPrev(api.canScrollPrev());
    setCanNext(api.canScrollNext());
  }, [api]);

  useEffect(() => {
    if (!api) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza el estado inicial con embla al montar
    update();
    api.on("scroll", update).on("reInit", update).on("select", update);
    return () => {
      api.off("scroll", update).off("reInit", update).off("select", update);
    };
  }, [api, update]);

  const arrow = "inline-flex h-11 w-11 items-center justify-center rounded-full border border-brand-navy-dark/80 text-brand-navy-dark transition-colors hover:bg-brand-navy-dark hover:text-white disabled:pointer-events-none disabled:opacity-25";

  return (
    <section className="py-20 sm:py-24">
      <div className="wrap">
        <div className="flex items-end justify-between gap-6">
          <h2 className="h-sec">{title}</h2>
          <div className="flex items-center gap-5">
            {href && (
              <Link href={href} className="link-u hidden text-[15px] font-medium text-brand-navy-dark sm:inline">
                {linkLabel}
              </Link>
            )}
            <div className="hidden gap-2 md:flex">
              <button type="button" aria-label="Anteriores" className={arrow} disabled={!canPrev} onClick={() => api?.scrollPrev()}>
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button type="button" aria-label="Siguientes" className={arrow} disabled={!canNext} onClick={() => api?.scrollNext()}>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-9 overflow-hidden" ref={ref}>
          <div className="-ml-4 flex touch-pan-y sm:-ml-6">
            {products.map((p, i) => (
              <div key={p.id} className="min-w-0 shrink-0 grow-0 basis-[76%] pl-4 sm:basis-[42%] sm:pl-6 lg:basis-1/4">
                <ProductCard product={p} priority={i < 2} badge={badges?.[p.id]} />
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 h-[3px] w-full overflow-hidden rounded-full bg-line">
          <div
            className="h-full rounded-full bg-brand-navy-dark transition-[width] duration-150"
            style={{ width: `${Math.max(18, progress * 100)}%` }}
          />
        </div>
        {note && <div className="mt-4 text-[13px] text-ink-3">{note}</div>}
        {href && (
          <Link href={href} className="btn btn-line mt-8 w-full sm:hidden">
            {linkLabel}
          </Link>
        )}
      </div>
    </section>
  );
}
