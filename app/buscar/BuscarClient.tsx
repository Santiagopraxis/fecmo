"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";
import productsData from "@/data/products.json";
import type { Product } from "@/lib/types";
import { searchProducts } from "@/lib/search";
import { LuxGrid } from "@/components/products/LuxGrid";
import { Breadcrumbs } from "@/components/site/PageIntro";
import { buildWhatsAppLink } from "@/lib/whatsapp";

const products = productsData as unknown as Product[];
const SUGGESTIONS = ["Horno", "Freidora", "Molino", "Arepas", "Leña", "Licuadora", "Plancha", "Olla"];

export default function BuscarClient() {
  const router = useRouter();
  const params = useSearchParams();
  const initial = params.get("q") ?? "";
  const [query, setQuery] = useState(initial);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza con la URL al navegar
    setQuery(initial);
  }, [initial]);

  // Mantiene la URL al día sin recargar (sirve para compartir el enlace)
  useEffect(() => {
    const t = setTimeout(() => {
      const q = query.trim();
      const url = q ? `/buscar?q=${encodeURIComponent(q)}` : "/buscar";
      window.history.replaceState(null, "", url);
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  const results = useMemo(() => searchProducts(products, query, 999), [query]);

  return (
    <div className="pb-24 pt-32 sm:pt-36">
      <div className="wrap">
      <Breadcrumbs items={[{ label: "Inicio", href: "/" }, { label: "Buscar" }]} />

      <div className="mt-10 sm:mt-14">
        <h1 className="lbl text-ink-3">Buscar en el catálogo</h1>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            router.replace(`/buscar?q=${encodeURIComponent(query.trim())}`);
          }}
          className="mt-4 flex items-center gap-4 border-b border-ink pb-3"
          role="search"
        >
          <Search className="h-7 w-7 shrink-0 text-ink sm:h-9 sm:w-9" strokeWidth={1.2} />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Horno, freidora, molino…"
            aria-label="Buscar productos"
            className="w-full bg-transparent font-heading text-[clamp(2rem,5.5vw,4.5rem)] font-semibold tracking-[-0.03em] text-brand-navy-dark placeholder:text-ink-3/50 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              aria-label="Borrar búsqueda"
              onClick={() => setQuery("")}
              className="flex h-10 w-10 shrink-0 items-center justify-center border border-line text-ink-2 hover:border-ink hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </form>

        <div className="mt-5 flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => setQuery(s)}
              className={`border px-4 py-1.5 text-[13.5px] transition-colors ${
                query.toLowerCase() === s.toLowerCase() ? "border-ink bg-ink text-paper-3" : "border-line text-ink hover:border-ink"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      </div>
      <div className="mt-14">
        {!query.trim() ? (
          <p className="py-16 text-center text-[15px] text-ink-2">Escribe el nombre de un equipo, un material o un uso.</p>
        ) : results.length === 0 ? (
          <div className="py-16 text-center">
            <p className="headline text-[clamp(1.8rem,3.5vw,2.75rem)]">Sin resultados para “{query}”</p>
            <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-ink-2">
              Prueba con otra palabra o escríbenos: te ayudamos a encontrar el equipo que necesitas.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <a
                href={buildWhatsAppLink(`Hola, estoy buscando: ${query}. ¿Lo tienen?`)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-lux btn-lux-dark"
              >
                Preguntar por WhatsApp <ArrowUpRight className="h-4 w-4" />
              </a>
              <Link href="/productos" className="btn-lux btn-lux-line">
                Ver catálogo
              </Link>
            </div>
          </div>
        ) : (
          <LuxGrid key={query} products={results} />
        )}
      </div>
    </div>
  );
}
