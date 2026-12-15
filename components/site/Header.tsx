"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search, X } from "lucide-react";
import { CartButton } from "@/components/site/CartButton";
import { SearchDialog } from "@/components/search/SearchDialog";
import { useSearchStore } from "@/lib/search-store";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import type { Category } from "@/lib/types";

const ease = [0.76, 0, 0.24, 1] as const;

const LINKS = [
  { href: "/productos", label: "Equipos" },
  { href: "/productos/hornos-panaderos", label: "Hornos" },
  { href: "/productos/hornos-tipo-tunel", label: "Arepas" },
  { href: "/nosotros", label: "Nosotros" },
  { href: "/contacto", label: "Contacto" },
];

/** Entradas grandes del menú a pantalla completa, cada una con su foto. */
const MENU = [
  { label: "Hornos", href: "/productos/hornos-panaderos", image: "/editorial/panaderia.jpg" },
  { label: "Arepas", href: "/productos/hornos-tipo-tunel", image: "/editorial/arepas.jpg" },
  { label: "Asaderos", href: "/productos/hornos-para-pollos", image: "/editorial/asadero.jpg" },
  { label: "Molinos", href: "/productos/molinos", image: "/editorial/molino-industrial.jpg" },
  { label: "Todo el catálogo", href: "/productos", image: "/editorial/estudio.jpg" },
  { label: "Nosotros", href: "/nosotros", image: "/editorial/equipo.jpg" },
  { label: "Contacto", href: "/contacto", image: "/editorial/hero.jpg" },
];

export function Header({ categories }: { categories: Category[]; images?: Record<string, string | null> }) {
  const pathname = usePathname();
  const openSearch = useSearchStore((s) => s.openSearch);
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState(0);
  const [hidden, setHidden] = useState(false);
  const [compact, setCompact] = useState(false);
  const [pill, setPill] = useState<string | null>(null);
  const [workshop, setWorkshop] = useState<{ open: boolean; text: string } | null>(null);

  // Horario del taller en hora de Colombia: lunes a sábado, 8 a. m. – 5 p. m.
  useEffect(() => {
    const check = () => {
      const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Bogota", weekday: "short", hour: "numeric", hour12: false }).formatToParts(new Date());
      const day = parts.find((x) => x.type === "weekday")?.value ?? "";
      const hour = Number(parts.find((x) => x.type === "hour")?.value ?? 0);
      const isOpen = day !== "Sun" && hour >= 8 && hour < 17;
      setWorkshop({ open: isOpen, text: isOpen ? "Taller abierto · hasta las 5 p. m." : "Taller cerrado · abrimos 8 a. m." });
    };
    check();
    const t = setInterval(check, 60_000);
    return () => clearInterval(t);
  }, []);
  const total = categories.reduce((s, c) => s + c.count, 0);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- cerrar el menú al cambiar de ruta
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.documentElement.classList.toggle("lenis-stopped", open);
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  // La barra se esconde al bajar y vuelve al subir
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > 600 && y > last + 2);
      if (y < last - 2) setHidden(false);
      setCompact(y > 80);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <motion.header
        animate={{ y: hidden && !open ? -120 : 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-x-0 top-0 z-[60] flex justify-center px-3 pt-3 sm:pt-4"
      >
        <motion.div
          initial={{ y: -40, opacity: 0, maxWidth: 1240 }}
          animate={{ y: 0, opacity: 1, maxWidth: compact ? 760 : 1240 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: open ? 0 : 0.1 }}
          className={`relative flex h-[60px] w-full items-center justify-between gap-3 rounded-full border pl-3 pr-2 backdrop-blur-xl transition-[background-color,box-shadow,border-color] duration-500 sm:h-[64px] sm:pl-5 ${
            compact || open
              ? "border-white/60 bg-white/85 shadow-[0_18px_50px_-20px_rgba(6,44,71,0.45)]"
              : "border-brand-navy-dark/10 bg-white/60 shadow-[0_8px_30px_-20px_rgba(6,44,71,0.3)]"
          }`}
        >
          <Link href="/" aria-label="Industrias FECMO — inicio" className="flex shrink-0 items-center gap-3">
            <Image src="/brand/fecmo-logo.png" alt="Industrias FECMO" width={900} height={352} priority className="h-8 w-auto sm:h-9" />
          </Link>

          {/* Estado del taller (solo en la barra abierta) */}
          <AnimatePresence>
            {!compact && workshop && (
              <motion.span
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.3 }}
                className="hidden items-center gap-2 rounded-full bg-brand-navy-dark/[0.05] px-3 py-1.5 text-[12px] text-ink-2 xl:flex"
              >
                <span className="relative flex h-2 w-2">
                  {workshop.open && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-teal opacity-70" />}
                  <span className={`relative inline-flex h-2 w-2 rounded-full ${workshop.open ? "bg-brand-teal" : "bg-ink-3"}`} />
                </span>
                {workshop.text}
              </motion.span>
            )}
          </AnimatePresence>

          <nav className="hidden items-center lg:flex" aria-label="Principal" onMouseLeave={() => setPill(null)}>
            {LINKS.map((l) => {
              const active = pathname === l.href || (l.href !== "/productos" && pathname.startsWith(l.href));
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  onMouseEnter={() => setPill(l.href)}
                  className={`relative rounded-full px-4 py-2 text-[14px] font-medium transition-colors ${active ? "text-brand-navy-dark" : "text-ink-2 hover:text-brand-navy-dark"}`}
                >
                  {pill === l.href && (
                    <motion.span
                      layoutId="nav-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      className="absolute inset-0 -z-10 rounded-full bg-brand-navy-dark/[0.07]"
                    />
                  )}
                  {l.label}
                  {active && <span className="absolute inset-x-4 -bottom-0.5 h-[2px] rounded-full bg-brand-teal" />}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1">
            <button
              onClick={() => openSearch()}
              aria-label="Buscar productos"
              className={`group inline-flex h-10 items-center gap-2.5 rounded-full text-brand-navy-dark transition-all duration-300 hover:bg-brand-navy-dark/[0.06] ${
                compact ? "w-10 justify-center" : "w-10 justify-center md:w-auto md:border md:border-brand-navy-dark/10 md:pl-3.5 md:pr-2"
              }`}
            >
              <Search className="h-[18px] w-[18px] shrink-0" strokeWidth={1.8} />
              {!compact && (
                <span className="hidden items-center gap-6 text-[13.5px] text-ink-3 md:flex">
                  Buscar equipo
                  <kbd className="rounded-md border border-line bg-white px-1.5 py-0.5 font-sans text-[11px] text-ink-3">⌘K</kbd>
                </span>
              )}
            </button>
            <CartButton />
            <button
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-label={open ? "Cerrar menú" : "Abrir menú"}
              className="group ml-1 inline-flex h-11 items-center gap-3 rounded-full bg-brand-navy-dark pl-4 pr-3.5 text-white transition-colors hover:bg-brand-navy sm:pl-5"
            >
              <span className="relative hidden h-4 overflow-hidden text-[13px] font-medium sm:block">
                <motion.span animate={{ y: open ? "-100%" : "0%" }} transition={{ duration: 0.4, ease: [0.76, 0, 0.24, 1] }} className="flex flex-col leading-4">
                  <span>Menú</span>
                  <span>Cerrar</span>
                </motion.span>
              </span>
              <span className="relative flex h-6 w-6 items-center justify-center rounded-full bg-white/15">
                <span className={`absolute h-[1.5px] w-3 bg-white transition-all duration-300 ${open ? "rotate-45" : "-translate-y-[3px]"}`} />
                <span className={`absolute h-[1.5px] w-3 bg-white transition-all duration-300 ${open ? "-rotate-45" : "translate-y-[3px]"}`} />
              </span>
            </button>
          </div>
        </motion.div>
      </motion.header>

      {/* Menú a pantalla completa */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.8, ease }}
            className="fixed inset-0 z-[55] grid grid-cols-1 bg-white lg:grid-cols-2"
            data-lenis-prevent
          >
            <div className="flex flex-col justify-between overflow-y-auto px-6 pb-8 pt-28 sm:px-12 lg:px-16">
              <ul className="space-y-1">
                {MENU.map((m, i) => (
                  <li key={m.href} className="overflow-hidden">
                    <motion.div
                      initial={{ y: "110%" }}
                      animate={{ y: 0 }}
                      transition={{ duration: 0.8, delay: 0.25 + i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <Link
                        href={m.href}
                        onMouseEnter={() => setHover(i)}
                        onFocus={() => setHover(i)}
                        className={`group flex items-baseline gap-4 font-heading text-[clamp(2.2rem,5vw,4.4rem)] font-semibold leading-[1.02] tracking-[-0.025em] transition-colors ${
                          hover === i ? "text-brand-navy-dark" : "text-brand-navy-dark/25"
                        }`}
                      >
                        <span className="lbl w-8 shrink-0 text-ink-3">{String(i + 1).padStart(2, "0")}</span>
                        {m.label}
                      </Link>
                    </motion.div>
                  </li>
                ))}
              </ul>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7, duration: 0.6 }}
                className="mt-10 flex flex-wrap items-end justify-between gap-6 border-t border-line pt-6 text-[14px] text-ink-2"
              >
                <div>
                  <p className="lbl text-ink-3">Taller</p>
                  <p className="mt-2">Cra 19a #17-24 · Armenia, Quindío</p>
                </div>
                <div>
                  <p className="lbl text-ink-3">{total} equipos</p>
                  <a href={buildWhatsAppLink("Hola, quiero información sobre los equipos de Industrias FECMO.")} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-brand-navy-dark underline-offset-4 hover:underline">
                    WhatsApp +57 317 588 2755
                  </a>
                </div>
              </motion.div>
            </div>

            <div className="relative hidden overflow-hidden lg:block">
              <AnimatePresence initial={false}>
                <motion.div
                  key={hover}
                  initial={{ clipPath: "inset(100% 0 0 0)", scale: 1.15 }}
                  animate={{ clipPath: "inset(0% 0 0 0)", scale: 1 }}
                  exit={{ opacity: 1 }}
                  transition={{ duration: 0.9, ease }}
                  className="absolute inset-0"
                >
                  <Image src={MENU[hover].image} alt="" fill sizes="50vw" className="object-cover" />
                </motion.div>
              </AnimatePresence>
            </div>

            <button onClick={() => setOpen(false)} aria-label="Cerrar menú" className="sr-only">
              <X />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <SearchDialog />
    </>
  );
}
