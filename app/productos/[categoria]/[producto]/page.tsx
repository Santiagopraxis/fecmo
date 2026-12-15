import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MessageCircle, Plus, ShieldCheck, Truck } from "lucide-react";
import { getAllProducts, getProduct, getProductsByCategory, formatCOP } from "@/lib/products";
import { prettyLabel, prettySpec, prettyTitle, productSubtitle } from "@/lib/format";
import { ProductGallery } from "@/components/products/ProductGallery";
import { AddToCartPanel } from "@/components/products/AddToCartPanel";
import { ProductShot } from "@/components/products/ProductShot";
import { ProductTile, TileGrid } from "@/components/products/ProductTile";
import { FullBleed } from "@/components/site/FullBleed";
import { Reveal } from "@/components/site/Reveal";
import { CATEGORY_BANNERS } from "@/lib/category-banners";
import { Breadcrumbs } from "@/components/site/PageIntro";
import { SITE_URL } from "@/lib/company";
import { breadcrumbJsonLd, jsonLdString } from "@/lib/seo";

export function generateStaticParams() {
  return getAllProducts().map((p) => ({ categoria: p.categorySlug, producto: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ categoria: string; producto: string }>;
}): Promise<Metadata> {
  const { categoria, producto } = await params;
  const product = getProduct(categoria, producto);
  if (!product) return {};
  const title = prettyTitle(product.title);
  const sub = productSubtitle(product);
  const path = `/productos/${product.categorySlug}/${product.slug}`;
  return {
    title: sub ? `${title} · ${sub}` : title,
    alternates: { canonical: path },
    description: `${title} de Industrias FECMO. ${Object.entries(product.specs)
      .filter(([k]) => k !== "CATEGORIA")
      .slice(0, 3)
      .map(([k, v]) => `${prettyLabel(k)}: ${prettySpec(v)}`)
      .join(". ")}.`,
    openGraph: product.images[0] ? { images: [product.images[0]] } : undefined,
  };
}

const HIDDEN_SPECS = new Set(["CATEGORIA"]);

export default async function ProductPage({ params }: { params: Promise<{ categoria: string; producto: string }> }) {
  const { categoria, producto } = await params;
  const product = getProduct(categoria, producto);
  if (!product) notFound();

  const title = prettyTitle(product.title);
  const subtitle = productSubtitle(product);
  const related = getProductsByCategory(categoria)
    .filter((p) => p.id !== product.id)
    .slice(0, 10);
  const specEntries = Object.entries(product.specs).filter(([k]) => !HIDDEN_SPECS.has(k));
  const variants = product.priceVariants
    ? Object.entries(product.priceVariants).filter(([, price]) => price != null)
    : [];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: subtitle ? `${title} · ${subtitle}` : title,
    sku: product.id,
    url: `${SITE_URL}/productos/${product.categorySlug}/${product.slug}`,
    category: product.category,
    image: product.images.map((src) => `${SITE_URL}${src}`),
    description: specEntries.map(([k, v]) => `${prettyLabel(k)}: ${prettySpec(v)}`).join(". "),
    ...(product.categorySlug === "importados" ? {} : { brand: { "@type": "Brand", name: "Industrias FECMO" }, manufacturer: { "@id": `${SITE_URL}/#organization` } }),
    ...(product.price
      ? {
          offers: {
            "@type": "Offer",
            url: `${SITE_URL}/productos/${product.categorySlug}/${product.slug}`,
            priceCurrency: "COP",
            price: product.price,
            itemCondition: "https://schema.org/NewCondition",
            availability: "https://schema.org/InStock",
            seller: { "@id": `${SITE_URL}/#organization` },
          },
        }
      : {}),
  };
  const crumbsLd = breadcrumbJsonLd([
    { name: "Inicio", path: "/" },
    { name: "Catálogo", path: "/productos" },
    { name: product.category, path: `/productos/${product.categorySlug}` },
    { name: title },
  ]);

  const related4 = related.slice(0, 4);
  const mood = CATEGORY_BANNERS[categoria] ?? "/editorial/horno-detalle.jpg";

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(crumbsLd) }} />

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Fotos: en escritorio una debajo de otra, enormes y sobre blanco */}
        <div className="lg:col-span-7">
          <div className="pt-24 lg:hidden">
            <div className="wrap">
              <ProductGallery images={product.images} title={title} />
            </div>
          </div>
          <div className="hidden gap-px bg-line lg:grid">
            {(product.images.length ? product.images : [""]).map((src, i) => (
              <Reveal key={`${src}-${i}`} y={0} className="relative h-[88svh] min-h-[600px] bg-white">
                {src ? (
                  <ProductShot src={src} alt={i === 0 ? title : ""} priority={i === 0} sizes="58vw" pad="8%" maxScale={1.5} />
                ) : (
                  <span className="absolute inset-0 flex items-center justify-center text-ink-3">Sin imagen</span>
                )}
              </Reveal>
            ))}
          </div>
        </div>

        {/* Ficha fija a la derecha */}
        <div className="border-line lg:col-span-5 lg:border-l">
          <div className="px-5 pb-16 pt-8 sm:px-8 lg:sticky lg:top-0 lg:max-h-screen lg:overflow-y-auto lg:px-12 lg:pb-12 lg:pt-32 xl:px-16" data-lenis-prevent>
            <Breadcrumbs
              items={[
                { label: "Catálogo", href: "/productos" },
                { label: product.category, href: `/productos/${product.categorySlug}` },
              ]}
            />
            <h1 className="mt-6 font-heading text-[clamp(2.4rem,3.6vw,3.6rem)] font-semibold leading-[0.98] tracking-[-0.025em] text-brand-navy-dark">{title}</h1>
            {subtitle && <p className="mt-3 text-[16px] text-ink-2">{subtitle}</p>}

            <p className="mt-8 text-[clamp(1.5rem,2vw,1.85rem)] font-medium tracking-[-0.01em] text-brand-navy-dark">
              {product.price != null ? formatCOP(product.price) : "Precio a cotizar"}
            </p>
            {product.price != null && <p className="mt-1.5 text-[13px] text-ink-3">COP. El envío se calcula al confirmar el pedido.</p>}

            {variants.length > 0 && (
              <div className="mt-6">
                <p className="lbl text-ink-3">Presentaciones</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {variants.map(([tag, price]) => (
                    <li key={tag} className="border border-line px-3.5 py-2 text-[13px] text-brand-navy-dark">
                      {tag} · {formatCOP(price)}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-8">
              <AddToCartPanel product={product} />
            </div>

            <ul className="mt-8 space-y-3 border-y border-line py-6 text-[14px] text-ink">
              {[
                { icon: Truck, text: "Envíos a toda Colombia" },
                { icon: ShieldCheck, text: product.categorySlug === "importados" ? "Equipo importado con respaldo" : "Garantía en materiales y soldaduras" },
                { icon: MessageCircle, text: "Asesoría antes y después de comprar" },
              ].map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3">
                  <Icon className="h-[17px] w-[17px] shrink-0 text-brand-teal-dark" strokeWidth={1.7} />
                  {text}
                </li>
              ))}
            </ul>

            <div>
              {specEntries.length > 0 && (
                <details open className="group border-b border-line">
                  <summary className="flex cursor-pointer list-none items-center justify-between py-5 [&::-webkit-details-marker]:hidden">
                    <span className="lbl text-brand-navy-dark">Ficha técnica</span>
                    <Plus className="h-4 w-4 text-brand-navy-dark transition-transform duration-300 group-open:rotate-45" />
                  </summary>
                  <dl className="pb-5">
                    {specEntries.map(([key, value]) => (
                      <div key={key} className="grid grid-cols-[120px_1fr] gap-4 py-2.5 sm:grid-cols-[150px_1fr]">
                        <dt className="text-[13.5px] text-ink-3">{prettyLabel(key)}</dt>
                        <dd className="text-[14px] leading-relaxed text-ink">{prettySpec(value)}</dd>
                      </div>
                    ))}
                  </dl>
                </details>
              )}
              <details className="group border-b border-line">
                <summary className="flex cursor-pointer list-none items-center justify-between py-5 [&::-webkit-details-marker]:hidden">
                  <span className="lbl text-brand-navy-dark">Envío y entrega</span>
                  <Plus className="h-4 w-4 text-brand-navy-dark transition-transform duration-300 group-open:rotate-45" />
                </summary>
                <p className="pb-5 text-[14px] leading-relaxed text-ink-2">
                  Despachamos desde nuestro taller en Armenia, Quindío, a cualquier ciudad de Colombia. El costo y el tiempo de envío dependen del destino y se confirman contigo antes de despachar.
                </p>
              </details>
              <details className="group border-b border-line">
                <summary className="flex cursor-pointer list-none items-center justify-between py-5 [&::-webkit-details-marker]:hidden">
                  <span className="lbl text-brand-navy-dark">Garantía y soporte</span>
                  <Plus className="h-4 w-4 text-brand-navy-dark transition-transform duration-300 group-open:rotate-45" />
                </summary>
                <p className="pb-5 text-[14px] leading-relaxed text-ink-2">
                  Respaldamos materiales y soldaduras de los equipos que fabricamos. Si tienes una duda de uso o mantenimiento, escríbenos por WhatsApp y te atiende el equipo del taller.
                </p>
              </details>
            </div>
          </div>
        </div>
      </div>

      <FullBleed
        image={mood}
        label="Hecho en Armenia, Quindío"
        title={["Fabricado en nuestro", "taller, pieza por pieza."]}
        cta={{ href: "/nosotros", label: "Conoce el taller" }}
        height="h-[85svh] min-h-[520px]"
        align="bottom-left"
      />

      {related4.length > 0 && (
        <section className="pt-24 sm:pt-28">
          <div className="wrap mb-10 flex items-end justify-between gap-6">
            <div>
              <p className="lbl text-ink-3">{product.category}</p>
              <h2 className="t-sec mt-3 text-brand-navy-dark">También te puede servir</h2>
            </div>
            <Link href={`/productos/${product.categorySlug}`} className="btn-lux btn-lux-line hidden sm:inline-flex">
              Ver la categoría
            </Link>
          </div>
          <TileGrid>
            {related4.map((p) => (
              <ProductTile key={p.id} product={p} tall />
            ))}
          </TileGrid>
        </section>
      )}
    </>
  );
}
