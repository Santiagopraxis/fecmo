"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useReducedMotion } from "@/lib/use-reduced-motion";

export type GalleryItem = { href: string; title: string; meta?: string; image: string; contain?: boolean };

/** Galería que avanza de lado mientras se baja (en escritorio); en celular es un carrusel normal. */
export function HorizontalGallery({ label, title, items }: { label: string; title: string; items: GalleryItem[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const track = useRef<HTMLDivElement>(null);
  const travel = useRef(0);
  useEffect(() => {
    const measure = () => {
      const el = track.current;
      if (el) travel.current = Math.max(0, el.scrollWidth - window.innerWidth + 80);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);
  // Recorrido en píxeles: de la primera a la última tarjeta mientras la sección está fijada
  const x = useTransform(scrollYProgress, (v) => -Math.min(1, Math.max(0, (v - 0.05) / 0.9)) * travel.current);

  const card = (it: GalleryItem) => (
    <Link href={it.href} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden bg-white">
        <Image
          src={it.image}
          alt=""
          fill
          sizes="(max-width: 1024px) 70vw, 30vw"
          className={`${it.contain ? "object-contain p-[12%]" : "object-cover"} transition-transform duration-[1.2s] ease-out-quint group-hover:scale-[1.06]`}
        />
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <p className="font-heading text-[clamp(1.3rem,1.8vw,1.7rem)] font-semibold leading-tight text-brand-navy-dark">{it.title}</p>
        {it.meta && <p className="lbl shrink-0 text-ink-3">{it.meta}</p>}
      </div>
    </Link>
  );

  return (
    <>
      {/* Escritorio: fijada y desplazándose de lado */}
      <section ref={ref} className="relative hidden overflow-x-clip bg-paper-2 lg:block" style={{ height: reduce ? "auto" : `${items.length * 38}vh` }}>
        <div className={reduce ? "overflow-x-auto py-24" : "sticky top-0 flex h-screen flex-col justify-center overflow-hidden"}>
          <div className="wrap flex items-end justify-between gap-8">
            <div>
              <p className="lbl text-ink-3">{label}</p>
              <h2 className="t-sec mt-3 text-brand-navy-dark">{title}</h2>
            </div>
            <Link href="/productos" className="btn-lux btn-lux-line">
              Ver catálogo completo
            </Link>
          </div>
          <motion.div ref={track} style={reduce ? undefined : { x }} className="mt-12 flex w-max gap-6 pl-[max(2.5rem,calc((100vw-1280px)/2+2.5rem))]">
            {items.map((it) => (
              <div key={it.href} className="w-[28vw] max-w-[440px] shrink-0">
                {card(it)}
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Celular y tablet */}
      <section className="bg-paper-2 py-20 lg:hidden">
        <div className="wrap">
          <p className="lbl text-ink-3">{label}</p>
          <h2 className="t-sec mt-3 text-brand-navy-dark">{title}</h2>
        </div>
        <div className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 sm:px-8">
          {items.map((it) => (
            <div key={it.href} className="w-[72vw] shrink-0 snap-start sm:w-[44vw]">
              {card(it)}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
