"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";

const ease = [0.22, 1, 0.36, 1] as const;
const wipe = [0.76, 0, 0.24, 1] as const;
const DURATION = 6;
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

const SLIDES = [
  {
    src: "/editorial/laminadora-arepas.jpg",
    pos: "60% 50%",
    label: "Laminadoras de arepas",
    title: ["Nuestra estrella:", "la laminadora."],
    text: "Lámina pareja y arepas del mismo tamaño, una tras otra. La fabricamos sobre pedido, según tu producción.",
    href: "/productos/laminadoras-de-arepas",
    cta: "Ver laminadoras",
  },
  {
    src: "/editorial/panaderia.jpg",
    pos: "50% 50%",
    label: "Hornos panaderos",
    title: ["Hecho para durar", "generaciones."],
    text: "Hornos de 2 a 6 cámaras en acero inoxidable, fabricados sobre pedido para tu negocio.",
    href: "/productos/hornos-panaderos",
    cta: "Ver hornos panaderos",
  },
  {
    src: "/editorial/arepas.jpg",
    pos: "50% 55%",
    label: "Túneles para arepas",
    title: ["Arepas a escala,", "sin parar."],
    text: "Bandas de asado continuas para producir cientos de arepas por hora.",
    href: "/productos/hornos-tipo-tunel",
    cta: "Ver túneles",
  },
  {
    src: "/editorial/asadero.jpg",
    pos: "50% 50%",
    label: "Hornos para pollos",
    title: ["Asar a la vista,", "vender más."],
    text: "Hornos en vidrio y acero que venden solos desde la vitrina de tu asadero.",
    href: "/productos/hornos-para-pollos",
    cta: "Ver hornos para pollos",
  },

];

/** Carrusel de fotos a pantalla completa: cortina entre fotos, titular por línea, pestañas con avance y gesto de arrastre. */
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [dir, setDir] = useState<1 | -1>(1);
  const [paused, setPaused] = useState(false);
  const [tick, setTick] = useState(0); // reinicia la barra de avance
  const [warm, setWarm] = useState(false); // precarga de las otras fotos, después de la primera
  // La primera foto entra con CSS (se ve aunque el JavaScript no haya cargado): mejora mucho la carga en celular.
  const first = prev === null;
  const startX = useRef<number | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setWarm(true), 2500);
    return () => clearTimeout(t);
  }, []);

  const go = useCallback((next: number, d?: 1 | -1) => {
    setIndex((cur) => {
      const n = (next + SLIDES.length) % SLIDES.length;
      if (n === cur) return cur;
      setPrev(cur);
      setDir(d ?? (n > cur ? 1 : -1));
      return n;
    });
    setTick((t) => t + 1);
  }, []);
  const next = useCallback(() => go(index + 1, 1), [go, index]);
  const back = useCallback(() => go(index - 1, -1), [go, index]);

  // Avance automático (se detiene con el mouse encima o con la pestaña oculta)
  useEffect(() => {
    if (paused || reduce) return;
    const t = setTimeout(next, DURATION * 1000);
    return () => clearTimeout(t);
  }, [index, tick, paused, reduce, next]);

  useEffect(() => {
    const onVis = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // Parallax al bajar
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(p, (v) => `${v * 25}%`);
  const textY = useTransform(p, (v) => `${v * -30}%`);
  const textOp = useTransform(p, (v) => 1 - clamp01(v / 0.6));

  const slide = SLIDES[index];
  const hidden = dir === 1 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)";

  return (
    <section
      ref={ref}
      aria-roledescription="carrusel"
      aria-label="Equipos FECMO"
      className="relative isolate h-[100svh] min-h-[640px] select-none overflow-hidden bg-brand-navy-dark text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onPointerDown={(e) => (startX.current = e.clientX)}
      onPointerUp={(e) => {
        if (startX.current === null) return;
        const dx = e.clientX - startX.current;
        startX.current = null;
        if (Math.abs(dx) > 60) (dx < 0 ? next : back)();
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") next();
        if (e.key === "ArrowLeft") back();
      }}
    >
      {/* Precarga de las demás fotos, en segundo plano y cuando la primera ya se ve */}
      {warm && (
        <div aria-hidden="true" className="pointer-events-none absolute h-px w-px overflow-hidden opacity-0">
          {SLIDES.slice(1).map((s) => (
            <Image key={s.src} src={s.src} alt="" width={1600} height={900} fetchPriority="low" sizes="(orientation: portrait) 220vw, 100vw" />
          ))}
        </div>
      )}

      {/* Fotos */}
      <motion.div className="absolute inset-0 -z-20" style={reduce ? undefined : { y: imgY }}>
        {prev !== null && prev !== index && (
          <div className="absolute inset-0">
            <Image src={SLIDES[prev].src} alt="" fill sizes="(orientation: portrait) 220vw, 100vw" className="scale-[1.08] object-cover" style={{ objectPosition: SLIDES[prev].pos }} />
          </div>
        )}
        <motion.div
          key={`${slide.src}-${tick}`}
          initial={prev === null || reduce ? false : { clipPath: hidden }}
          animate={{ clipPath: "inset(0 0 0 0%)" }}
          transition={{ duration: 1.25, ease: wipe }}
          className="absolute inset-0"
        >
          <motion.div
            initial={reduce ? false : { scale: prev === null ? 1.18 : 1.3, x: prev === null ? 0 : dir * 60 }}
            animate={{ scale: 1.08, x: 0 }}
            transition={{ duration: DURATION + 1.5, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0"
          >
            <Image src={slide.src} alt={slide.label} fill priority={index === 0} sizes="(orientation: portrait) 220vw, 100vw" className="object-cover" style={{ objectPosition: slide.pos }} />
          </motion.div>
        </motion.div>
      </motion.div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-navy-dark/85 via-brand-navy-dark/10 to-transparent" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-navy-dark/45 via-transparent to-transparent" />

      {/* Texto de cada foto */}
      <motion.div style={reduce ? undefined : { y: textY, opacity: textOp }} className="absolute inset-x-0 bottom-[112px] sm:bottom-[118px]">
        <div className="px-5 sm:px-8 lg:px-12">
          <AnimatePresence mode="wait">
            <motion.div key={slide.label} exit={{ opacity: 0, y: -16, transition: { duration: 0.35 } }}>
              <div className="overflow-hidden">
                <motion.p
                  initial={first ? false : { y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.8, delay: 0.35, ease }}
                  className={`lbl text-white/75 ${first ? "hero-rise" : ""}`}
                  style={first ? { animationDelay: "0.1s" } : undefined}
                >
                  {String(index + 1).padStart(2, "0")} — {slide.label}
                </motion.p>
              </div>
              <h1 className="t-giant mt-3 max-w-[14ch] text-[clamp(2.3rem,5.2vw,5.4rem)] leading-[0.86]" aria-live="polite">
                {slide.title.map((line, i) => (
                  <span key={line} className="block overflow-x-visible overflow-y-clip pb-[0.05em]">
                    <motion.span
                      className={`block ${first ? "hero-rise" : ""}`}
                      style={first ? { animationDelay: `${0.15 + i * 0.08}s` } : undefined}
                      initial={first ? false : { y: "110%" }}
                      animate={{ y: 0 }}
                      transition={{ duration: 1.1, delay: 0.45 + i * 0.1, ease }}
                    >
                      {line}
                    </motion.span>
                  </span>
                ))}
              </h1>
              <motion.div
                initial={first ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.75, ease }}
                className={`mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8 ${first ? "hero-fade" : ""}`}
                style={first ? { animationDelay: "0.35s" } : undefined}
              >
                <p className="max-w-[34ch] text-[15px] leading-snug text-white/80">{slide.text}</p>
                <Link href={slide.href} className="btn-lux btn-lux-white self-start sm:self-auto" onPointerDown={(e) => e.stopPropagation()}>
                  {slide.cta}
                </Link>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Pestañas con avance + flechas */}
      <div className="absolute inset-x-0 bottom-0 border-t border-white/15 bg-brand-navy-dark/20 backdrop-blur-md">
        <div className="flex items-stretch px-5 pr-20 sm:px-8 sm:pr-24 lg:px-12 lg:pr-24">
          <div className="grid flex-1 grid-cols-4">
            {SLIDES.map((s, i) => (
              <button
                key={s.src}
                type="button"
                onClick={() => go(i)}
                onPointerDown={(e) => e.stopPropagation()}
                aria-label={`${String(i + 1).padStart(2, "0")} ${s.label}`}
                aria-current={i === index}
                className="group relative py-5 pr-4 text-left sm:py-6"
              >
                <span className="absolute inset-x-0 top-0 h-[2px] bg-white/15" />
                {i === index && (
                  <motion.span
                    key={`bar-${index}-${tick}-${paused}`}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: paused || reduce ? 0.12 : 1 }}
                    transition={{ duration: paused || reduce ? 0.4 : DURATION, ease: "linear" }}
                    className="absolute inset-x-0 top-0 h-[2px] origin-left bg-brand-teal"
                  />
                )}
                <span className={`lbl block transition-colors ${i === index ? "text-white" : "text-white/45 group-hover:text-white/80"}`}>
                  {String(i + 1).padStart(2, "0")}
                  <span className="ml-3 hidden xl:inline">{s.label}</span>
                </span>
              </button>
            ))}
          </div>
          <div className="ml-4 hidden items-center gap-2 border-l border-white/15 pl-4 sm:ml-8 sm:flex sm:pl-8">
            <button
              type="button"
              onClick={back}
              onPointerDown={(e) => e.stopPropagation()}
              aria-label="Foto anterior"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/30 transition-colors hover:border-white hover:bg-white hover:text-brand-navy-dark"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={next}
              onPointerDown={(e) => e.stopPropagation()}
              aria-label="Foto siguiente"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/30 transition-colors hover:border-white hover:bg-white hover:text-brand-navy-dark"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
