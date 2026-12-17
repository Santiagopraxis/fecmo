import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { formatCOP, getAllCategories, getCategoryFromPrice, getCategoryImage } from "@/lib/products";
import { CATEGORY_GROUPS } from "@/lib/category-groups";
import { FEATURED } from "@/lib/featured";
import { CollectionHero } from "@/components/products/CollectionHero";
import { ProductShot } from "@/components/products/ProductShot";
import { LineReveal } from "@/components/site/Motion";
import { Reveal } from "@/components/site/Reveal";
import { SearchTrigger } from "@/components/search/SearchTrigger";

export const metadata: Metadata = {
  title: "Catálogo de productos",
  description:
    "Todo el catálogo de maquinaria industrial de Industrias FECMO por familias: hornos, cocción y fritura, procesamiento, panadería, utensilios e importados.",
  alternates: { canonical: "/productos" },
};

/** Catálogo por familias: primero eliges qué tipo de equipo buscas, después ves los productos de esa categoría. */
export default function ProductosPage() {
  const categories = getAllCategories();
  const bySlug = new Map(categories.map((c) => [c.slug, c]));
  const total = categories.reduce((s, c) => s + c.count, 0);

  return (
    <>
      <CollectionHero
        crumbs={[{ label: "Inicio", href: "/" }, { label: "Catálogo" }]}
        label={`${total} equipos · ${CATEGORY_GROUPS.length} familias`}
        title="Todos los equipos"
        lead="Elige una familia y luego la categoría. Si ya sabes qué buscas, usa el buscador."
        image="/editorial/horno-detalle.jpg"
      />

      {/* Familias fijas arriba + buscador */}
      <div className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur-md">
        <div className="wrap flex items-center justify-between gap-6 py-3.5">
          <nav className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0" aria-label="Familias">
            {CATEGORY_GROUPS.map((g) => (
              <a
                key={g.name}
                href={`#${g.slugs[0]}`}
                className="shrink-0 rounded-full border border-line px-4 py-2 text-[13.5px] text-brand-navy-dark transition-colors hover:border-brand-navy-dark"
              >
                {g.short}
              </a>
            ))}
          </nav>
          <div className="hidden shrink-0 xl:block">
            <SearchTrigger />
          </div>
        </div>
      </div>

      {/* Equipo estrella */}
      <section className="wrap pt-14 sm:pt-16">
        <Link href={FEATURED.href} className="group relative flex min-h-[260px] items-end overflow-hidden rounded-3xl p-6 sm:min-h-[320px] sm:p-10">
          <Image src={FEATURED.image} alt="" fill sizes="(max-width: 1280px) 100vw, 1280px" quality={90} className="object-cover transition-transform duration-1000 group-hover:scale-[1.03]" />
          <span className="absolute inset-0 bg-gradient-to-r from-brand-navy-dark/85 via-brand-navy-dark/40 to-transparent" />
          <span className="relative max-w-md text-white">
            <span className="inline-block rounded-full bg-brand-teal px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-navy-dark">{FEATURED.badge}</span>
            <span className="mt-3 block font-heading text-[clamp(1.9rem,4vw,3.2rem)] font-semibold leading-[0.95]">{FEATURED.name}</span>
            <span className="mt-3 block text-[15px] leading-snug text-white/85">{FEATURED.line}</span>
            <span className="btn-lux btn-lux-white mt-5 inline-flex">
              Ver laminadoras <ArrowRight className="h-4 w-4" />
            </span>
          </span>
        </Link>
      </section>

      <div className="pb-24">
        {CATEGORY_GROUPS.map((group) => {
          const cats = group.slugs.map((s) => bySlug.get(s)).filter((c): c is NonNullable<typeof c> => Boolean(c));
          const count = cats.reduce((s, c) => s + c.count, 0);
          if (count === 0) return null;
          return (
            <section key={group.name} id={group.slugs[0]} className="scroll-mt-24 pt-20 sm:pt-24">
              <div className="wrap grid grid-cols-1 gap-8 lg:grid-cols-12">
                {/* Encabezado de la familia con su foto */}
                <div className="lg:col-span-4">
                  <div className="lg:sticky lg:top-28">
                    <p className="lbl text-ink-3">{count} equipos</p>
                    <LineReveal lines={[group.name]} className="t-sec mt-3 text-brand-navy-dark" />
                    <p className="mt-3 max-w-sm text-[15.5px] leading-relaxed text-ink-2">{group.blurb}</p>
                    {group.image && (
                      <Reveal className="relative mt-6 hidden aspect-[4/3] overflow-hidden rounded-2xl lg:block">
                        <Image src={group.image} alt="" fill sizes="30vw" className="object-cover" />
                      </Reveal>
                    )}
                  </div>
                </div>

                {/* Categorías */}
                <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:col-span-8">
                  {group.name === FEATURED.group && (
                    <Reveal>
                      <Link href={FEATURED.href} className="group block">
                        <div className="relative aspect-square overflow-hidden rounded-2xl">
                          <Image src={FEATURED.image} alt="" fill sizes="(max-width: 640px) 45vw, 22vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.05]" />
                          <span className="absolute left-3 top-3 rounded-full bg-brand-teal px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-brand-navy-dark">
                            {FEATURED.badge}
                          </span>
                        </div>
                        <p className="mt-3 font-heading text-[17px] font-semibold leading-tight text-brand-navy-dark">{FEATURED.name}</p>
                        <p className="mt-1 text-[13px] text-ink-3">Asesoría y cotización</p>
                      </Link>
                    </Reveal>
                  )}
                  {cats.map((c, i) => {
                    const img = getCategoryImage(c.slug);
                    const from = getCategoryFromPrice(c.slug);
                    return (
                      <Reveal key={c.slug} delay={(i % 3) * 0.06}>
                        <Link href={`/productos/${c.slug}`} className="group block">
                          <div className="relative aspect-square overflow-hidden rounded-2xl border border-line bg-white transition-[border-color,box-shadow] duration-500 group-hover:border-brand-navy/25 group-hover:shadow-[0_24px_50px_-30px_rgba(6,44,71,0.45)]">
                            {img && (
                              <ProductShot
                                src={img}
                                alt=""
                                sizes="(max-width: 640px) 45vw, 22vw"
                                pad="10%"
                                maxScale={1.25}
                                className="transition-transform duration-700 ease-out-quint group-hover:scale-[1.05]"
                              />
                            )}
                            <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-brand-navy-dark text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                              <ArrowRight className="h-4 w-4" />
                            </span>
                          </div>
                          <p className="mt-3 font-heading text-[17px] font-semibold leading-tight text-brand-navy-dark">{c.name}</p>
                          <p className="mt-1 text-[13px] text-ink-3">
                            {c.count} {c.count === 1 ? "equipo" : "equipos"}
                            {from != null && <> · desde {formatCOP(from)}</>}
                          </p>
                        </Link>
                      </Reveal>
                    );
                  })}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
