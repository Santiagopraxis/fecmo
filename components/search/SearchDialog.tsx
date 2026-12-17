"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, CornerDownLeft, Search, X } from "lucide-react";
import productsData from "@/data/products.json";
import categoriesData from "@/data/categories.json";
import type { Category, Product } from "@/lib/types";
import { searchProducts } from "@/lib/search";
import { formatCOP } from "@/lib/products";
import { normalize, prettyTitle, productHref, productSubtitle } from "@/lib/format";
import { useSearchStore } from "@/lib/search-store";
import { FEATURED, matchesFeatured } from "@/lib/featured";
import { buildWhatsAppLink } from "@/lib/whatsapp";

const products = productsData as unknown as Product[];
const categories = categoriesData as unknown as Category[];

const SUGGESTIONS = ["Horno panadero", "Freidora", "Molino", "Túnel para arepas", "Fogón de leña", "Licuadora industrial"];

export function SearchDialog() {
  const router = useRouter();
  const { open, initialQuery, openSearch, closeSearch } = useSearchStore();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [mounted, setMounted] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- portal solo en cliente
    setMounted(true);
  }, []);

  // Atajos globales: ⌘K / Ctrl+K y "/"
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const typing = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (useSearchStore.getState().open) closeSearch();
        else openSearch();
      } else if (e.key === "/" && !typing && !useSearchStore.getState().open) {
        e.preventDefault();
        openSearch();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openSearch, closeSearch]);

  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reinicia el buscador al abrir
    setQuery(initialQuery);
    setActive(0);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => inputRef.current?.focus(), 30);
    return () => {
      document.body.style.overflow = prev;
      clearTimeout(t);
    };
  }, [open, initialQuery]);

  const results = useMemo(() => searchProducts(products, query, 8), [query]);
  const totalMatches = useMemo(() => searchProducts(products, query, 999).length, [query]);
  const matchedCategories = useMemo(() => {
    const q = normalize(query);
    if (!q) return [];
    return categories.filter((c) => normalize(c.name).includes(q) || q.split(" ").some((t) => t.length > 2 && normalize(c.name).includes(t))).slice(0, 4);
  }, [query]);

  function go(href: string) {
    closeSearch();
    router.push(href);
  }

  function seeAll() {
    if (!query.trim()) return;
    go(`/buscar?q=${encodeURIComponent(query.trim())}`);
  }

  function onInputKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") {
      e.preventDefault();
      closeSearch();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, Math.max(results.length - 1, 0)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (results[active]) go(productHref(results[active]));
      else seeAll();
    }
  }

  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [active]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          role="dialog"
          aria-modal="true"
          aria-label="Buscar productos"
        >
          <button
            aria-label="Cerrar búsqueda"
            className="absolute inset-0 bg-ink/40 backdrop-blur-[3px]"
            onClick={closeSearch}
          />

          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto mt-0 flex max-h-[100dvh] w-full max-w-3xl flex-col overflow-hidden bg-paper-3 shadow-2xl shadow-ink/20 sm:mt-[9vh] sm:max-h-[78vh] sm:rounded-xl"
          >
            {/* Campo */}
            <div className="flex items-center gap-3 border-b border-line px-5 sm:px-6">
              <Search className="h-5 w-5 shrink-0 text-ink-2" strokeWidth={1.5} />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActive(0);
                }}
                onKeyDown={onInputKey}
                placeholder="Busca un equipo: horno, freidora, molino…"
                className="h-16 w-full bg-transparent text-[17px] tracking-[-0.01em] text-ink placeholder:text-ink-3 focus:outline-none sm:h-[72px] sm:text-xl"
                aria-label="Buscar en el catálogo"
                autoComplete="off"
                spellCheck={false}
              />
              <button
                onClick={closeSearch}
                className="flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-line px-3 font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-2 transition-colors hover:border-ink hover:text-ink"
              >
                <span className="hidden sm:inline">Esc</span>
                <X className="h-3.5 w-3.5 sm:hidden" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain">
              {!query.trim() ? (
                <div className="px-5 py-6 sm:px-6">
                  <p className="eyebrow">Lo más buscado</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {SUGGESTIONS.map((s) => (
                      <button
                        key={s}
                        onClick={() => {
                          setQuery(s);
                          inputRef.current?.focus();
                        }}
                        className="rounded-full border border-line px-4 py-2 text-[14px] text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper-3"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                  <p className="eyebrow mt-8">Categorías</p>
                  <div className="mt-3 grid grid-cols-2 gap-x-6 sm:grid-cols-3">
                    {categories.map((c) => (
                      <button
                        key={c.slug}
                        onClick={() => go(`/productos/${c.slug}`)}
                        className="group flex items-baseline justify-between border-b border-line/70 py-2.5 text-left text-[14px] text-ink"
                      >
                        <span className="link-u">{c.name}</span>
                        <span className="font-mono text-[11px] text-ink-3">{String(c.count).padStart(2, "0")}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : results.length === 0 && matchesFeatured(query) ? (
                <div className="p-5 sm:p-6">
                  <button onClick={() => go(FEATURED.href)} className="group flex w-full items-center gap-4 rounded-2xl border border-line p-3 text-left transition-colors hover:border-brand-navy-dark">
                    <span className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl">
                      <Image src={FEATURED.image} alt="" fill sizes="112px" className="object-cover" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-navy">{FEATURED.badge}</span>
                      <span className="block font-heading text-[19px] font-semibold leading-tight text-brand-navy-dark">{FEATURED.name}</span>
                      <span className="block text-[13px] text-ink-3">Asesoría y cotización según tu producción</span>
                    </span>
                    <ArrowRight className="h-5 w-5 shrink-0 text-brand-navy-dark transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              ) : results.length === 0 ? (
                <div className="px-6 py-14 text-center">
                  <p className="headline text-2xl">Sin resultados para “{query}”</p>
                  <p className="mx-auto mt-3 max-w-sm text-[15px] text-ink-2">
                    Prueba con otra palabra o pregúntanos directamente por WhatsApp: te ayudamos a encontrarlo.
                  </p>
                  <a
                    href={buildWhatsAppLink(`Hola, estoy buscando: ${query}. ¿Lo tienen?`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-lux btn-lux-dark mt-6"
                  >
                    Preguntar por WhatsApp <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>
              ) : (
                <div className="py-3">
                  {(matchedCategories.length > 0 || matchesFeatured(query)) && (
                    <div className="flex flex-wrap gap-2 px-5 pb-3 pt-1 sm:px-6">
                      {matchesFeatured(query) && (
                        <button
                          onClick={() => go(FEATURED.href)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-brand-teal px-3.5 py-1.5 text-[13px] font-medium text-brand-navy-dark transition-colors hover:bg-brand-navy-dark hover:text-white"
                        >
                          {FEATURED.name}
                          <span className="text-[10px] uppercase tracking-[0.08em] opacity-70">{FEATURED.badge}</span>
                        </button>
                      )}
                      {matchedCategories.map((c) => (
                        <button
                          key={c.slug}
                          onClick={() => go(`/productos/${c.slug}`)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-paper-2 px-3.5 py-1.5 text-[13px] text-ink transition-colors hover:bg-ink hover:text-paper-3"
                        >
                          {c.name}
                          <span className="font-mono text-[10px] opacity-60">{c.count}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  <p className="eyebrow px-5 pb-2 pt-1 sm:px-6">
                    {totalMatches} {totalMatches === 1 ? "equipo" : "equipos"}
                  </p>
                  <ul ref={listRef}>
                    {results.map((p, i) => (
                      <li key={p.id} data-index={i}>
                        <Link
                          href={productHref(p)}
                          onClick={closeSearch}
                          onMouseEnter={() => setActive(i)}
                          className={`flex items-center gap-4 px-5 py-3 transition-colors sm:px-6 ${active === i ? "bg-paper-2" : ""}`}
                        >
                          <span className="stage relative h-16 w-16 shrink-0 rounded-md">
                            {p.images[0] && (
                              <Image src={p.images[0]} alt="" fill sizes="64px" className="object-contain p-1.5" />
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[15px] font-medium tracking-[-0.01em] text-ink">
                              {prettyTitle(p.title)}
                            </span>
                            <span className="mt-0.5 block truncate text-[13px] text-ink-2">
                              {p.category}
                              {productSubtitle(p) ? ` · ${productSubtitle(p)}` : ""}
                            </span>
                          </span>
                          <span className="hidden shrink-0 text-right font-mono text-[12px] text-ink sm:block">
                            {formatCOP(p.price)}
                          </span>
                          {active === i && <CornerDownLeft className="hidden h-4 w-4 shrink-0 text-ink-3 sm:block" />}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {query.trim() && results.length > 0 && (
              <button
                onClick={seeAll}
                className="flex items-center justify-between border-t border-line bg-paper px-5 py-4 text-left text-[14px] text-ink transition-colors hover:bg-paper-2 sm:px-6"
              >
                <span>
                  Ver todos los resultados para <strong className="font-medium">“{query.trim()}”</strong>
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}

            <div className="hidden items-center gap-5 border-t border-line px-6 py-3 font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-3 sm:flex">
              <span>↑ ↓ navegar</span>
              <span>↵ abrir</span>
              <span>esc cerrar</span>
              <span className="ml-auto">⌘K / Ctrl K</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
