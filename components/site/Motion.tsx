"use client";

import type React from "react";

import Image from "next/image";
import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useReducedMotion } from "@/lib/use-reduced-motion";

const ease = [0.22, 1, 0.36, 1] as const;

/** Titular que entra línea por línea, cada línea saliendo de una máscara. */
export function LineReveal({
  lines,
  className = "",
  as = "h2",
  delay = 0,
  immediate = false,
  style,
}: {
  lines: string[];
  className?: string;
  style?: React.CSSProperties;
  as?: "h1" | "h2" | "p";
  delay?: number;
  immediate?: boolean;
}) {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  return (
    <Tag className={className} style={style} aria-label={lines.join(" ")}>
      {lines.map((line, i) => (
        <span key={i} className="block overflow-x-visible overflow-y-clip pb-[0.08em]" aria-hidden="true">
          <motion.span
            className="block"
            initial={reduce ? false : { y: "105%" }}
            {...(immediate ? { animate: { y: 0 } } : { whileInView: { y: 0 }, viewport: { once: true, margin: "0px 0px -10% 0px" } })}
            transition={{ duration: 1.1, delay: delay + i * 0.09, ease }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

/** Foto que se descubre con una cortina al entrar y luego se mueve con un parallax leve. */
export function RevealImage({
  src,
  alt = "",
  sizes = "100vw",
  className = "",
  position = "center",
  priority = false,
  parallax = 8,
  from = "bottom",
  quality = 75,
}: {
  src: string;
  alt?: string;
  sizes?: string;
  className?: string;
  position?: string;
  priority?: boolean;
  parallax?: number;
  from?: "bottom" | "left" | "right";
  /** 90 para fotos de personas o con detalle fino; 75 por defecto. */
  quality?: 75 | 90;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [`-${parallax}%`, `${parallax}%`]);
  const hidden = from === "left" ? "inset(0 100% 0 0)" : from === "right" ? "inset(0 0 0 100%)" : "inset(100% 0 0 0)";

  return (
    <motion.div
      ref={ref}
      className={`overflow-hidden ${className}`}
      initial={reduce || priority ? false : { clipPath: hidden }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }}
      viewport={{ once: true, margin: "0px 0px -5% 0px" }}
      transition={{ duration: 1.3, ease: [0.76, 0, 0.24, 1] }}
    >
      <motion.div
        className={parallax ? "absolute inset-x-0 -inset-y-[12%]" : "absolute inset-0"}
        style={reduce ? undefined : { y }}
        initial={reduce || priority ? false : { scale: 1.18 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.8, ease }}
      >
        <Image src={src} alt={alt} fill sizes={sizes} quality={quality} priority={priority} className="object-cover" style={{ objectPosition: position }} />
      </motion.div>
    </motion.div>
  );
}

/** Párrafo grande cuyas palabras se encienden a medida que se baja. */
export function ScrollWords({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 45%"] });
  const words = text.split(" ");
  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => (
        <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
          {w}
        </Word>
      ))}
    </p>
  );
}

function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, (v) => 0.18 + 0.82 * Math.min(1, Math.max(0, (v - range[0]) / (range[1] - range[0]))));
  return (
    <motion.span style={{ opacity }} className="inline-block pr-[0.25em]">
      {children}
    </motion.span>
  );
}
