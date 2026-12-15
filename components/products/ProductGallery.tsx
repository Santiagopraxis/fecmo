"use client";

import Image from "next/image";
import { ProductShot } from "@/components/products/ProductShot";
import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ArrowRight } from "lucide-react";

export function ProductGallery({ images, title }: { images: string[]; title: string }) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: images.length > 1 });
  const [selected, setSelected] = useState(0);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelected(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza el estado inicial con embla al montar
    onSelect();
    emblaApi.on("select", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi, onSelect]);

  if (images.length === 0) {
    return (
      <div className="stage flex aspect-square items-center justify-center text-[14px] text-ink-3">
        Sin imagen disponible
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row-reverse sm:gap-4">
      <div className="stage relative flex-1">
        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex">
            {images.map((src, i) => (
              <div key={src} className="relative aspect-square min-w-0 flex-[0_0_100%] bg-white">
                <ProductShot
                  src={src}
                  alt={`${title} — imagen ${i + 1}`}
                  priority={i === 0}
                  sizes="(max-width: 1024px) 100vw, 55vw"
                  pad="8%"
                  maxScale={1.5}
                />
              </div>
            ))}
          </div>
        </div>

        {images.length > 1 && (
          <span className="absolute left-4 top-4 rounded-full border border-line bg-white px-2.5 py-1 text-[12px] text-ink-2 sm:left-5 sm:top-5">
            {selected + 1} / {images.length}
          </span>
        )}

        {images.length > 1 && (
          <div className="absolute bottom-4 right-4 flex gap-2 sm:bottom-5 sm:right-5">
            <button
              aria-label="Imagen anterior"
              onClick={() => emblaApi?.scrollPrev()}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white text-brand-navy-dark transition-colors hover:border-brand-navy-dark hover:bg-brand-navy-dark hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
            </button>
            <button
              aria-label="Imagen siguiente"
              onClick={() => emblaApi?.scrollNext()}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white text-brand-navy-dark transition-colors hover:border-brand-navy-dark hover:bg-brand-navy-dark hover:text-white"
            >
              <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
            </button>
          </div>
        )}
      </div>

      {images.length > 1 && (
        <div className="no-scrollbar flex gap-2 overflow-x-auto sm:w-20 sm:flex-col sm:overflow-visible">
          {images.map((src, i) => (
            <button
              key={src}
              aria-label={`Ver imagen ${i + 1}`}
              onClick={() => emblaApi?.scrollTo(i)}
              className={`stage relative h-20 w-20 shrink-0 rounded-md ring-1 ring-inset transition-all ${
                selected === i ? "ring-2 ring-brand-navy-dark" : "ring-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <Image src={src} alt="" fill sizes="80px" className="object-contain p-2" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
