"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { CartButton } from "@/components/site/CartButton";
import { SearchDialog } from "@/components/search/SearchDialog";
import { ProductShot } from "@/components/products/ProductShot";
import { CATEGORY_GROUPS } from "@/lib/category-groups";
import { FEATURED } from "@/lib/featured";
import { useSearchStore } from "@/lib/search-store";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import type { Category } from "@/lib/types";

const ease = [0.22, 1, 0.36, 1] as const;
const curtain = [0.76, 0, 0.24, 1] as const;
const WHATSAPP = buildWhatsAppLink("Hola, quiero información sobre los equipos de Industrias FECMO.");

const cop = (n: number) => new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n);

type Props = {
  categories: Category[];
  images: Record<string, string | null>;
  fromPrices: Record<string, number | null>;
};

/** Tarjeta del equipo estrella: va primero dentro de su familia en el súper menú. */
function FeaturedCard({ onClick }: { onClick?: () => void }) {
  return (
    <Link href={FEATURED.href} onClick={onClick} className="group block">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
        <Image src={FEATURED.image} alt="" fill sizes="240px" className="object-cover transition-transform duration-700 ease-out-quint group-hover:scale-[1.06]" />
        <span className="absolute left-2.5 top-2.5 rounded-full bg-brand-teal px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-brand-navy-dark">
          {FEATURED.badge}
        </span>
      </div>
      <p className="mt-2.5 text-[14.5px] font-medium leading-tight text-brand-navy-dark">{FEATURED.name}</p>
      <p className="mt-0.5 text-[12.5px] text-ink-3">Asesoría y cotización</p>
    </Link>
  );
}

export function Header({ categories, images, fromPrices }: Props) {
  const pathname = usePathname();
  const openSearch = useSearchStore((s) => s.openSearch);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mega, setMega] = useState<number | null>(null); // familia abierta en el súper menú
  const [menuFamily, setMenuFamily] = useState(0); // familia activa en el menú a pantalla completa
  const [mobileFamily, setMobileFamily] = useState<number | null>(null);
  const [hidden, setHidden] = useState(false);
  const [compact, setCompact] = useState(false);
  const [workshop, setWorkshop] = useState<{ open: boolean; text: string } | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const bySlug = new Map(categories.map((c) => [c.slug, c]));
  const total = categories.reduce((s, c) => s + c.count, 0);
  const familyCount = (i: number) => CATEGORY_GROUPS[i].slugs.reduce((s, slug) => s + (bySlug.get(slug)?.count ?? 0), 0);

  // Horario de atención en hora de Colombia: lunes a sábado, 8 a. m. – 5 p. m.
  useEffect(() => {
    const check = () => {
      const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Bogota", weekday: "short", hour: "numeric", hour12: false }).formatToParts(new Date());
      const day = parts.find((x) => x.type === "weekday")?.value ?? "";
      const hour = Number(parts.find((x) => x.type === "hour")?.value ?? 0);
      const isOpen = day !== "Sun" && hour >= 8 && hour < 17;
      setWorkshop({ open: isOpen, text: isOpen ? "Atendiendo ahora · hasta las 5 p. m." : "Fuera de horario · atendemos desde las 8 a. m." });
    };
    check();
    const t = setInterval(check, 60_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- cerrar menús al cambiar de ruta
    setMenuOpen(false);
    setMega(null);
  }, [pathname]);

  useEffect(() => {
    document.documentElement.classList.toggle("lenis-stopped", menuOpen);
    document.documentElement.classList.toggle("menu-open", menuOpen);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- el menú siempre abre en el primer nivel
    if (!menuOpen) setMobileFamily(null);
    document.body.style.overflow = menuOpen ? "hidden" : "";
  }, [menuOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMega(null);
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // La barra se compacta al bajar, se esconde si sigues bajando y vuelve al subir
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y > 600 && y > last + 2) {
        setHidden(true);
        setMega(null);
      }
      if (y < last - 2) setHidden(false);
      setCompact(y > 80);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const openMega = (i: number) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setMega(i);
  };
  const scheduleClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setMega(null), 180);
  };

  /** Tarjeta de categoría con su foto, para el súper menú y el menú grande. */
  const CategoryCard = ({ slug, onClick, size = "md" }: { slug: string; onClick?: () => void; size?: "md" | "sm" }) => {
    const cat = bySlug.get(slug);
    if (!cat) return null;
    const img = images[slug];
    const from = fromPrices[slug];
    return (
      <Link href={`/productos/${slug}`} onClick={onClick} className="group block">
        <div className={`relative overflow-hidden rounded-2xl border border-line bg-white transition-[border-color,box-shadow] duration-500 group-hover:border-brand-navy/25 group-hover:shadow-[0_16px_40px_-24px_rgba(6,44,71,0.45)] ${size === "sm" ? "aspect-square" : "aspect-[4/3]"}`}>
          {img && (
            <ProductShot
              src={img}
              alt=""
              sizes={size === "sm" ? "45vw" : "220px"}
              pad="9%"
              maxScale={1.2}
              className="transition-transform duration-700 ease-out-quint group-hover:scale-[1.06]"
            />
          )}
        </div>
        <p className={`mt-2.5 font-medium leading-tight text-brand-navy-dark ${size === "sm" ? "text-[14px]" : "text-[14.5px]"}`}>{cat.name}</p>
        <p className="mt-0.5 text-[12.5px] text-ink-3">
          {cat.count} {cat.count === 1 ? "equipo" : "equipos"}
          {from != null && size === "md" && <> · desde {cop(from)}</>}
        </p>
      </Link>
    );
  };

  const navLink = "relative rounded-full px-3.5 py-2 text-[14px] font-medium transition-colors";

  return (
    <>
      {/* ---------------- Barra flotante ---------------- */}
      <motion.header
        animate={{ y: hidden && !menuOpen ? -120 : 0 }}
        transition={{ duration: 0.55, ease }}
        className="fixed inset-x-0 top-0 z-[60] flex justify-center px-3 pt-3 sm:pt-4"
        onMouseLeave={scheduleClose}
      >
        <motion.div
          initial={{ y: -40, opacity: 0, maxWidth: 1280 }}
          animate={{ y: 0, opacity: 1, maxWidth: compact && mega === null ? 820 : 1280 }}
          transition={{ duration: 0.7, ease }}
          className={`relative flex h-[60px] w-full items-center justify-between gap-3 rounded-full border pl-3 pr-2 backdrop-blur-xl transition-[background-color,box-shadow,border-color] duration-500 sm:h-[64px] sm:pl-5 ${
            compact || menuOpen || mega !== null
              ? "border-white/60 bg-white/90 shadow-[0_18px_50px_-20px_rgba(6,44,71,0.45)]"
              : "border-brand-navy-dark/10 bg-white/70 shadow-[0_8px_30px_-20px_rgba(6,44,71,0.3)]"
          }`}
        >
          <Link href="/" aria-label="Industrias FECMO — inicio" className="shrink-0" onMouseEnter={scheduleClose}>
            <Image src="/brand/fecmo-logo.png" alt="Industrias FECMO" width={900} height={352} priority className="h-8 w-auto sm:h-9" />
          </Link>

          {/* Familias (pantallas grandes y barra abierta) */}
          <nav className={`hidden items-center ${compact && mega === null ? "" : "xl:flex"}`} aria-label="Familias de equipos">
            <Link
              href={FEATURED.href}
              onMouseEnter={scheduleClose}
              className={`${navLink} flex items-center gap-1.5 ${pathname === FEATURED.href ? "text-brand-navy-dark" : "text-brand-navy-dark hover:bg-brand-navy-dark/[0.06]"}`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-brand-teal" aria-hidden="true" />
              {FEATURED.short}
            </Link>
            {CATEGORY_GROUPS.map((g, i) => (
              <button
                key={g.name}
                type="button"
                onMouseEnter={() => openMega(i)}
                onFocus={() => openMega(i)}
                onClick={() => (mega === i ? setMega(null) : openMega(i))}
                aria-expanded={mega === i}
                className={`${navLink} flex items-center gap-1 ${mega === i ? "bg-brand-navy-dark/[0.07] text-brand-navy-dark" : "text-ink-2 hover:text-brand-navy-dark"}`}
              >
                {g.short}
                <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-300 ${mega === i ? "rotate-180" : ""}`} strokeWidth={2} />
              </button>
            ))}
            <span className="mx-1 h-5 w-px bg-line" />
            <Link href="/nosotros" onMouseEnter={scheduleClose} className={`${navLink} ${pathname.startsWith("/nosotros") ? "text-brand-navy-dark" : "text-ink-2 hover:text-brand-navy-dark"}`}>
              Nosotros
            </Link>
          </nav>

          {/* Pantallas medianas o barra compacta: un solo botón "Equipos" */}
          <nav className={`hidden items-center gap-1 lg:flex ${compact && mega === null ? "" : "xl:hidden"}`} aria-label="Principal">
            <button
              type="button"
              onMouseEnter={() => openMega(mega ?? 0)}
              onClick={() => (mega !== null ? setMega(null) : openMega(0))}
              aria-expanded={mega !== null}
              className={`${navLink} flex items-center gap-1 ${mega !== null ? "bg-brand-navy-dark/[0.07] text-brand-navy-dark" : "text-ink-2 hover:text-brand-navy-dark"}`}
            >
              Equipos
              <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-300 ${mega !== null ? "rotate-180" : ""}`} strokeWidth={2} />
            </button>
            <Link href={FEATURED.href} onMouseEnter={scheduleClose} className={`${navLink} flex items-center gap-1.5 text-brand-navy-dark`}>
              <span className="h-1.5 w-1.5 rounded-full bg-brand-teal" aria-hidden="true" />
              {FEATURED.short}
            </Link>
            <Link href="/nosotros" onMouseEnter={scheduleClose} className={`${navLink} text-ink-2 hover:text-brand-navy-dark`}>
              Nosotros
            </Link>
            <Link href="/contacto" onMouseEnter={scheduleClose} className={`${navLink} text-ink-2 hover:text-brand-navy-dark`}>
              Contacto
            </Link>
          </nav>

          <div className="flex items-center gap-1" onMouseEnter={scheduleClose}>
            <button
              onClick={() => openSearch()}
              aria-label="Buscar productos"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-full px-2.5 text-brand-navy-dark transition-colors hover:bg-brand-navy-dark/[0.06] 2xl:border 2xl:border-brand-navy-dark/10 2xl:pl-3.5 2xl:pr-3"
            >
              <Search className="h-[18px] w-[18px] shrink-0" strokeWidth={1.8} />
              <span className="hidden text-[13.5px] text-ink-3 2xl:inline">Buscar</span>
              <kbd className="hidden rounded-md border border-line bg-white px-1.5 py-0.5 font-sans text-[11px] text-ink-3 2xl:inline">⌘K</kbd>
            </button>
            <CartButton />
            <button
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
              className="ml-1 inline-flex h-11 items-center gap-3 rounded-full bg-brand-navy-dark pl-4 pr-3.5 text-white transition-colors hover:bg-brand-navy sm:pl-5"
            >
              <span className="relative hidden h-4 overflow-hidden text-[13px] font-medium sm:block">
                <motion.span animate={{ y: menuOpen ? "-50%" : "0%" }} transition={{ duration: 0.4, ease: curtain }} className="flex flex-col leading-4">
                  <span>Menú</span>
                  <span>Cerrar</span>
                </motion.span>
              </span>
              <span className="relative flex h-6 w-6 items-center justify-center rounded-full bg-white/15">
                <span className={`absolute h-[1.5px] w-3 bg-white transition-all duration-300 ${menuOpen ? "rotate-45" : "-translate-y-[3px]"}`} />
                <span className={`absolute h-[1.5px] w-3 bg-white transition-all duration-300 ${menuOpen ? "-rotate-45" : "translate-y-[3px]"}`} />
              </span>
            </button>
          </div>
        </motion.div>

        {/* ---------------- Súper menú con fotos ---------------- */}
        <AnimatePresence>
          {mega !== null && !menuOpen && (
            <motion.div
              key="mega"
              initial={{ opacity: 0, y: -10, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.99 }}
              transition={{ duration: 0.35, ease }}
              onMouseEnter={() => openMega(mega)}
              className="absolute inset-x-3 top-[76px] mx-auto hidden max-w-[1280px] overflow-hidden rounded-[28px] border border-line bg-white shadow-[0_40px_90px_-40px_rgba(6,44,71,0.55)] lg:block sm:top-[84px]"
              data-lenis-prevent
            >
              <div className="grid grid-cols-[230px_1fr] xl:grid-cols-[230px_1fr_280px]">
                {/* Familias */}
                <div className="flex flex-col border-r border-line bg-paper-2/60 p-4">
                  <p className="lbl px-3 pb-2 pt-1 text-ink-3">Familias</p>
                  {CATEGORY_GROUPS.map((g, i) => (
                    <button
                      key={g.name}
                      type="button"
                      onMouseEnter={() => setMega(i)}
                      onFocus={() => setMega(i)}
                      className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-left text-[14.5px] transition-colors ${
                        mega === i ? "bg-white font-medium text-brand-navy-dark shadow-[0_6px_20px_-12px_rgba(6,44,71,0.35)]" : "text-ink-2 hover:text-brand-navy-dark"
                      }`}
                    >
                      {g.name}
                      <span className="text-[12px] text-ink-3">{familyCount(i)}</span>
                    </button>
                  ))}
                  <div className="mt-auto space-y-1 pt-6">
                    <Link href="/productos" className="flex items-center justify-between rounded-xl px-3 py-2.5 text-[14px] font-medium text-brand-navy-dark hover:bg-white">
                      Ver los {total} equipos <ArrowRight className="h-4 w-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setMega(null);
                        openSearch();
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-[14px] text-ink-2 hover:bg-white hover:text-brand-navy-dark"
                    >
                      <Search className="h-4 w-4" /> Buscar por nombre
                    </button>
                  </div>
                </div>

                {/* Categorías de la familia, con foto */}
                <div className="p-6">
                  <div className="mb-5 flex items-baseline justify-between gap-4">
                    <div>
                      <p className="font-heading text-[24px] font-semibold leading-none text-brand-navy-dark">{CATEGORY_GROUPS[mega].name}</p>
                      <p className="mt-1.5 text-[13.5px] text-ink-2">{CATEGORY_GROUPS[mega].blurb}</p>
                    </div>
                  </div>
                  <motion.div
                    key={mega}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, ease }}
                    className="grid grid-cols-4 gap-x-4 gap-y-5"
                  >
                    {CATEGORY_GROUPS[mega].name === FEATURED.group && <FeaturedCard />}
                    {CATEGORY_GROUPS[mega].slugs.map((slug) => (
                      <CategoryCard key={slug} slug={slug} />
                    ))}
                  </motion.div>
                </div>

                {/* Foto de la familia + horario de atención */}
                <div className="hidden flex-col gap-3 border-l border-line p-4 xl:flex">
                  <Link href={`/productos#${CATEGORY_GROUPS[mega].slugs[0]}`} className="group relative block flex-1 overflow-hidden rounded-2xl">
                    <AnimatePresence initial={false}>
                      <motion.div
                        key={mega}
                        initial={{ clipPath: "inset(100% 0 0 0)" }}
                        animate={{ clipPath: "inset(0% 0 0 0)" }}
                        transition={{ duration: 0.7, ease: curtain }}
                        className="absolute inset-0"
                      >
                        <Image src={CATEGORY_GROUPS[mega].image ?? "/editorial/estudio.jpg"} alt="" fill sizes="280px" className="object-cover transition-transform duration-1000 group-hover:scale-105" />
                      </motion.div>
                    </AnimatePresence>
                    <div className="absolute inset-0 bg-gradient-to-t from-brand-navy-dark/85 via-brand-navy-dark/10 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                      <p className="lbl text-white/70">{familyCount(mega)} equipos</p>
                      <p className="mt-1 font-heading text-[19px] font-semibold leading-tight">Ver todo {CATEGORY_GROUPS[mega].short.toLowerCase()}</p>
                    </div>
                  </Link>
                  {workshop && (
                    <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 rounded-2xl bg-paper-2 px-4 py-3 text-[13px] text-ink-2 hover:text-brand-navy-dark">
                      <span className="relative flex h-2 w-2">
                        {workshop.open && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-teal opacity-70" />}
                        <span className={`relative inline-flex h-2 w-2 rounded-full ${workshop.open ? "bg-brand-teal" : "bg-ink-3"}`} />
                      </span>
                      <span>
                        {workshop.text}
                        <span className="block text-[12px] text-ink-3">Asesoría por WhatsApp</span>
                      </span>
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      {/* ---------------- Menú a pantalla completa ---------------- */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.75, ease: curtain }}
            className="fixed inset-0 z-[55] overflow-y-auto bg-white"
            data-lenis-prevent
          >
            {/* Escritorio: familias a la izquierda, categorías con foto a la derecha */}
            <div className="hidden min-h-full grid-cols-12 gap-10 px-10 pb-10 pt-32 lg:grid xl:px-16">
              <div className="col-span-5 flex flex-col">
                <ul className="space-y-1">
                  {CATEGORY_GROUPS.map((g, i) => (
                    <li key={g.name} className="overflow-hidden">
                      <motion.button
                        type="button"
                        initial={{ y: "110%" }}
                        animate={{ y: 0 }}
                        transition={{ duration: 0.8, delay: 0.2 + i * 0.05, ease }}
                        onMouseEnter={() => setMenuFamily(i)}
                        onFocus={() => setMenuFamily(i)}
                        onClick={() => setMenuFamily(i)}
                        className={`flex w-full items-baseline gap-4 text-left font-heading text-[clamp(2.2rem,4vw,3.8rem)] font-semibold leading-[1.05] tracking-[-0.025em] transition-colors ${
                          menuFamily === i ? "text-brand-navy-dark" : "text-brand-navy-dark/25 hover:text-brand-navy-dark/60"
                        }`}
                      >
                        {g.short}
                        <span className="text-[14px] font-medium tracking-normal text-ink-3">{familyCount(i)}</span>
                      </motion.button>
                    </li>
                  ))}
                </ul>
                <div className="mt-auto grid grid-cols-3 gap-6 border-t border-line pt-6 text-[14px]">
                  <div>
                    <p className="lbl text-ink-3">Empresa</p>
                    <div className="mt-2 flex flex-col gap-1.5">
                      <Link href="/nosotros" className="text-brand-navy-dark hover:underline">Nosotros</Link>
                      <Link href="/contacto" className="text-brand-navy-dark hover:underline">Contacto</Link>
                      <Link href="/productos" className="text-brand-navy-dark hover:underline">Todo el catálogo</Link>
                    </div>
                  </div>
                  <div>
                    <p className="lbl text-ink-3">Tienda</p>
                    <p className="mt-2 text-ink-2">Cra 19a #17-24<br />Armenia, Quindío</p>
                  </div>
                  <div>
                    <p className="lbl text-ink-3">WhatsApp</p>
                    <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-brand-navy-dark hover:underline">
                      +57 317 588 2755
                    </a>
                    {workshop && <p className="mt-1 text-[12.5px] text-ink-3">{workshop.text}</p>}
                  </div>
                </div>
              </div>
              <div className="col-span-7">
                <motion.div key={menuFamily} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease }}>
                  <div className="flex items-end justify-between gap-6 border-b border-line pb-5">
                    <div>
                      <p className="font-heading text-[30px] font-semibold leading-none text-brand-navy-dark">{CATEGORY_GROUPS[menuFamily].name}</p>
                      <p className="mt-2 text-[14.5px] text-ink-2">{CATEGORY_GROUPS[menuFamily].blurb}</p>
                    </div>
                    <Link href={`/productos#${CATEGORY_GROUPS[menuFamily].slugs[0]}`} className="btn-lux btn-lux-line shrink-0">
                      Ver todo
                    </Link>
                  </div>
                  <div className="mt-6 grid grid-cols-3 gap-x-5 gap-y-6 xl:grid-cols-4">
                    {CATEGORY_GROUPS[menuFamily].name === FEATURED.group && <FeaturedCard onClick={() => setMenuOpen(false)} />}
                    {CATEGORY_GROUPS[menuFamily].slugs.map((slug) => (
                      <CategoryCard key={slug} slug={slug} />
                    ))}
                  </div>
                </motion.div>
              </div>
            </div>

            {/* Celular y tablet: menú en dos niveles (familias → categorías), pensado para el pulgar */}
            <div className="flex min-h-full flex-col px-5 pb-6 pt-[88px] sm:px-8 lg:hidden">
              <button
                onClick={() => {
                  setMenuOpen(false);
                  openSearch();
                }}
                className="flex h-12 w-full shrink-0 items-center gap-3 rounded-full bg-paper-2 px-5 text-left text-[15px] text-ink-3"
              >
                <Search className="h-[18px] w-[18px] text-brand-navy-dark" strokeWidth={1.8} />
                Buscar equipos
              </button>

              <div className="relative mt-6 flex-1">
                <AnimatePresence mode="wait" initial={false}>
                  {mobileFamily === null ? (
                    <motion.div
                      key="familias"
                      initial={{ opacity: 0, x: -24 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -24 }}
                      transition={{ duration: 0.28, ease }}
                    >
                      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.08, ease }}>
                        <Link href={FEATURED.href} onClick={() => setMenuOpen(false)} className="relative mb-6 flex h-32 items-end overflow-hidden rounded-3xl p-4 sm:h-40">
                          <Image src={FEATURED.image} alt="" fill sizes="(max-width: 640px) 100vw, 640px" className="object-cover" />
                          <span className="absolute inset-0 bg-gradient-to-t from-brand-navy-dark/85 via-brand-navy-dark/25 to-transparent" />
                          <span className="relative flex w-full items-end justify-between gap-3 text-white">
                            <span>
                              <span className="inline-block rounded-full bg-brand-teal px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-brand-navy-dark">
                                {FEATURED.badge}
                              </span>
                              <span className="mt-1.5 block font-heading text-[22px] font-semibold leading-tight">{FEATURED.name}</span>
                            </span>
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-brand-navy-dark">
                              <ChevronRight className="h-4 w-4" strokeWidth={2} />
                            </span>
                          </span>
                        </Link>
                      </motion.div>
                      <p className="lbl text-ink-3">Equipos · {total}</p>
                      <ul className="mt-2 grid grid-cols-1 sm:grid-cols-2 sm:gap-x-8">
                        {CATEGORY_GROUPS.map((g, i) => {
                          const thumb = images[g.slugs[0]];
                          return (
                            <motion.li
                              key={g.name}
                              initial={{ opacity: 0, y: 14 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.45, delay: 0.12 + i * 0.045, ease }}
                              className="border-b border-line"
                            >
                              <button type="button" onClick={() => setMobileFamily(i)} className="group flex w-full items-center gap-4 py-3.5 text-left">
                                <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-line bg-white">
                                  {thumb && <ProductShot src={thumb} alt="" sizes="56px" pad="10%" maxScale={1} />}
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block font-heading text-[23px] font-semibold leading-tight text-brand-navy-dark">{g.short}</span>
                                  <span className="block text-[12.5px] text-ink-3">
                                    {familyCount(i)} equipos · {g.slugs.length} {g.slugs.length === 1 ? "categoría" : "categorías"}
                                  </span>
                                </span>
                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-paper-2 text-brand-navy-dark transition-colors group-active:bg-brand-navy-dark group-active:text-white">
                                  <ChevronRight className="h-4 w-4" strokeWidth={2} />
                                </span>
                              </button>
                            </motion.li>
                          );
                        })}
                      </ul>
                      <motion.nav
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.4, delay: 0.45 }}
                        className="mt-6 grid grid-cols-3 gap-2"
                        aria-label="Empresa"
                      >
                        {[
                          { href: "/productos", label: "Catálogo" },
                          { href: "/nosotros", label: "Nosotros" },
                          { href: "/contacto", label: "Contacto" },
                        ].map((l) => (
                          <Link
                            key={l.href}
                            href={l.href}
                            onClick={() => setMenuOpen(false)}
                            className={`rounded-2xl border px-3 py-3 text-center text-[14px] font-medium transition-colors ${
                              pathname === l.href ? "border-brand-navy-dark bg-brand-navy-dark text-white" : "border-line text-brand-navy-dark active:bg-paper-2"
                            }`}
                          >
                            {l.label}
                          </Link>
                        ))}
                      </motion.nav>
                    </motion.div>
                  ) : (
                    <motion.div
                      key={`familia-${mobileFamily}`}
                      initial={{ opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 24 }}
                      transition={{ duration: 0.28, ease }}
                    >
                      <button
                        type="button"
                        onClick={() => setMobileFamily(null)}
                        className="-ml-1 flex items-center gap-1.5 rounded-full py-1.5 pr-3 text-[14px] font-medium text-ink-2 active:text-brand-navy-dark"
                      >
                        <ChevronLeft className="h-4 w-4" strokeWidth={2} /> Todas las familias
                      </button>
                      <h2 className="mt-3 font-heading text-[34px] font-semibold leading-none tracking-[-0.02em] text-brand-navy-dark">{CATEGORY_GROUPS[mobileFamily].name}</h2>
                      <p className="mt-2 text-[14px] leading-snug text-ink-2">{CATEGORY_GROUPS[mobileFamily].blurb}</p>
                      <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 sm:gap-x-6">
                        {CATEGORY_GROUPS[mobileFamily].name === FEATURED.group && (
                          <li className="border-b border-line">
                            <Link href={FEATURED.href} onClick={() => setMenuOpen(false)} className="flex items-center gap-4 py-3">
                              <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl">
                                <Image src={FEATURED.image} alt="" fill sizes="64px" className="object-cover" />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block text-[16px] font-semibold leading-snug text-brand-navy-dark">{FEATURED.name}</span>
                                <span className="block text-[12.5px] font-medium text-brand-navy">{FEATURED.badge} · asesoría y cotización</span>
                              </span>
                              <ChevronRight className="h-4 w-4 shrink-0 text-ink-3" strokeWidth={2} />
                            </Link>
                          </li>
                        )}
                        {CATEGORY_GROUPS[mobileFamily].slugs.map((slug, i) => {
                          const cat = bySlug.get(slug);
                          if (!cat) return null;
                          const from = fromPrices[slug];
                          return (
                            <motion.li
                              key={slug}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.4, delay: 0.06 + i * 0.04, ease }}
                              className="border-b border-line"
                            >
                              <Link href={`/productos/${slug}`} onClick={() => setMenuOpen(false)} className="flex items-center gap-4 py-3">
                                <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-line bg-white">
                                  {images[slug] && <ProductShot src={images[slug]!} alt="" sizes="64px" pad="9%" maxScale={1} />}
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block text-[16px] font-semibold leading-snug text-brand-navy-dark">{cat.name}</span>
                                  <span className="block text-[12.5px] text-ink-3">
                                    {cat.count} {cat.count === 1 ? "equipo" : "equipos"}
                                    {from != null && <> · desde {cop(from)}</>}
                                  </span>
                                </span>
                                <ChevronRight className="h-4 w-4 shrink-0 text-ink-3" strokeWidth={2} />
                              </Link>
                            </motion.li>
                          );
                        })}
                      </ul>
                      <Link
                        href={`/productos#${CATEGORY_GROUPS[mobileFamily].slugs[0]}`}
                        onClick={() => setMenuOpen(false)}
                        className="btn-lux btn-lux-line mt-6 h-12 w-full"
                      >
                        Ver toda la familia
                      </Link>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Contacto siempre a mano */}
              <div className="mt-8 shrink-0 rounded-3xl bg-brand-navy-dark p-5 text-white">
                {workshop && (
                  <p className="flex items-center gap-2 text-[13px] text-white/80">
                    <span className="relative flex h-2 w-2">
                      {workshop.open && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-teal opacity-70" />}
                      <span className={`relative inline-flex h-2 w-2 rounded-full ${workshop.open ? "bg-brand-teal" : "bg-white/40"}`} />
                    </span>
                    {workshop.text}
                  </p>
                )}
                <p className="mt-2 font-heading text-[20px] font-semibold leading-tight">¿No sabes qué equipo necesitas?</p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="flex h-12 items-center justify-center rounded-full bg-[#25D366] text-[14px] font-semibold text-white active:opacity-90">
                    WhatsApp
                  </a>
                  <a href="tel:+573175882755" className="flex h-12 items-center justify-center rounded-full border border-white/25 text-[14px] font-semibold text-white active:bg-white/10">
                    Llamar
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <SearchDialog />
    </>
  );
}
