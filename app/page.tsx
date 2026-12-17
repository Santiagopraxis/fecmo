import type { Metadata } from "next";
import Link from "next/link";
import { getAllCategories, getCategoryImage, getProductsByCategory, getShowcaseProducts } from "@/lib/products";
import { ProductTile, TileGrid } from "@/components/products/ProductTile";
import { HorizontalGallery } from "@/components/products/HorizontalGallery";
import { Hero } from "@/components/site/Hero";
import { FullBleed } from "@/components/site/FullBleed";
import { Reveal } from "@/components/site/Reveal";
import { LineReveal, RevealImage, ScrollWords } from "@/components/site/Motion";
import { buildWhatsAppLink } from "@/lib/whatsapp";

const SHOWCASE = ["hornos-panaderos", "hornos-tipo-tunel", "hornos-para-pollos", "freidoras", "molinos", "hornos-para-pizza", "asadores-y-parrillas", "fogones-de-lena"];
const BAKERY = ["hornos-panaderos", "hornos-rotatorios-de-panaderia", "cuartos-de-crecimiento", "bandejas"];
const BROWSE = [
  "hornos-panaderos",
  "hornos-tipo-tunel",
  "hornos-para-pollos",
  "freidoras",
  "molinos",
  "hornos-para-pizza",
  "fogones-de-lena",
  "estufas",
  "procesadores-de-carnes",
  "hornos-lechoneros",
];

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  const categories = getAllCategories();
  const bySlug = new Map(categories.map((c) => [c.slug, c]));
  const total = categories.reduce((s, c) => s + c.count, 0);
  const showcase = getShowcaseProducts(SHOWCASE, 8);
  const bakery = BAKERY.flatMap((s) => getProductsByCategory(s)).filter((p) => p.images.length > 0).slice(0, 4);
  const gallery = BROWSE.flatMap((slug) => {
    const cat = bySlug.get(slug);
    const img = getCategoryImage(slug);
    return cat && img ? [{ href: `/productos/${slug}`, title: cat.name, meta: `${cat.count}`, image: img, contain: true }] : [];
  });

  return (
    <>
      <Hero />

      {/* Los más pedidos, a lo Gucci: grandes y sobre blanco */}
      <section className="pt-24 sm:pt-32">
        <div className="wrap mb-12 flex items-end justify-between gap-6">
          <div>
            <Reveal y={12}>
              <p className="lbl text-ink-3">Selección</p>
            </Reveal>
            <LineReveal lines={["Los más pedidos"]} className="t-sec mt-3 text-brand-navy-dark" />
          </div>
          <Link href="/productos" className="btn-lux btn-lux-line hidden sm:inline-flex">
            Ver todos
          </Link>
        </div>
        <TileGrid>
          {showcase.map((p, i) => (
            <ProductTile key={p.id} product={p} priority={i < 4} tall />
          ))}
        </TileGrid>
      </section>

      <div className="h-24 sm:h-32" />

      <FullBleed
        image="/editorial/horno-detalle.jpg"
        label="Acero inoxidable"
        title={["Acero que aguanta", "el ritmo de tu negocio."]}
        text="Equipos en acero inoxidable de fabricantes de confianza, elegidos para trabajar todos los días, por años."
        cta={{ href: "/productos/hornos-panaderos", label: "Ver hornos" }}
        secondary={{ href: "/productos/hornos-rotatorios-de-panaderia", label: "Rotatorios" }}
        align="bottom-left"
      />

      {/* Dos fotos lado a lado, como un proyecto de constructora */}
      <section className="grid grid-cols-1 gap-1 bg-white pt-1 md:grid-cols-2">
        {[
          { href: "/productos/hornos-tipo-tunel", image: "/editorial/arepas.jpg", label: "Túneles para arepas", title: "Arepas a escala" },
          { href: "/productos/hornos-para-pollos", image: "/editorial/asadero.jpg", label: "Hornos para pollos", title: "Asar a la vista" },
        ].map((t, i) => (
          <Link key={t.href} href={t.href} className="group relative isolate flex h-[78svh] min-h-[520px] items-end overflow-hidden text-white">
            <RevealImage src={t.image} sizes="(max-width: 768px) 230vw, 85vw" className="absolute inset-0 -z-20" from={i === 0 ? "left" : "right"} />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-navy-dark/80 via-brand-navy-dark/10 to-transparent transition-opacity duration-700 group-hover:opacity-90" />
            <div className="w-full p-8 sm:p-12">
              <p className="lbl text-white/75">{t.label}</p>
              <p className="mt-3 font-heading text-[clamp(2.2rem,3.8vw,3.8rem)] font-semibold leading-none tracking-[-0.025em]">{t.title}</p>
              <span className="lbl mt-6 inline-flex items-center gap-3 border-b border-white/60 pb-1 transition-colors group-hover:border-white">Descubrir</span>
            </div>
          </Link>
        ))}
      </section>

      {/* Manifiesto */}
      <section className="bg-brand-navy-dark py-28 text-white sm:py-40">
        <div className="wrap grid grid-cols-1 gap-10 lg:grid-cols-12">
          <p className="lbl text-white/50 lg:col-span-3">Cómo trabajamos</p>
          <div className="lg:col-span-9">
            <ScrollWords
              className="font-heading text-[clamp(1.8rem,3.6vw,3.4rem)] font-medium leading-[1.12] tracking-[-0.02em]"
              text="Elegimos cada equipo con fabricantes de confianza y te ayudamos a escoger el que tu negocio necesita. Te asesoramos antes de comprar, te acompañamos en la entrega y te respaldamos después."
            />
            <Reveal delay={0.1} className="mt-12 grid grid-cols-2 gap-8 border-t border-white/15 pt-8 sm:grid-cols-4">
              {[
                [String(total), "equipos en catálogo"],
                [String(categories.length), "categorías"],
                ["1:1", "asesoría personalizada"],
                ["COL", "envíos a todo el país"],
              ].map(([n, t]) => (
                <div key={t}>
                  <p className="font-heading text-[clamp(2.2rem,3.4vw,3.2rem)] font-semibold leading-none text-brand-teal">{n}</p>
                  <p className="mt-2 text-[14px] text-white/65">{t}</p>
                </div>
              ))}
            </Reveal>
          </div>
        </div>
      </section>

      <HorizontalGallery label="Catálogo" title="Explora por categoría" items={gallery} />

      <FullBleed
        image="/editorial/molino-industrial.jpg"
        label="Molinos industriales"
        title={["Controla tu masa", "desde el grano."]}
        cta={{ href: "/productos/molinos", label: "Ver molinos" }}
        shade={0.4}
      />

      {bakery.length >= 4 && (
        <section className="py-24 sm:py-32">
          <div className="wrap mb-12 flex items-end justify-between gap-6">
            <div>
              <p className="lbl text-ink-3">Panadería</p>
              <LineReveal lines={["Todo para tu panadería"]} className="t-sec mt-3 text-brand-navy-dark" />
            </div>
            <Link href="/productos/hornos-panaderos" className="btn-lux btn-lux-line hidden sm:inline-flex">
              Ver panadería
            </Link>
          </div>
          <TileGrid>
            {bakery.map((p) => (
              <ProductTile key={p.id} product={p} tall />
            ))}
          </TileGrid>
        </section>
      )}

      {/* Nuestra gente: foto grande + texto */}
      <section className="grid grid-cols-1 lg:grid-cols-2">
        <RevealImage src="/editorial/equipo-grupo.jpg" alt="Equipo de Industrias FECMO" position="50% 40%" quality={90} parallax={0} sizes="(max-width: 1024px) 190vw, 60vw" className="relative h-[70svh] lg:h-auto lg:min-h-[760px]" />
        <div className="flex items-center bg-paper-2 px-6 py-20 sm:px-12 lg:px-20">
          <div className="max-w-lg">
            <p className="lbl text-ink-3">Nosotros</p>
            <LineReveal lines={["Nuestra mayor", "fortaleza es", "nuestra gente."]} className="t-big mt-4 text-brand-navy-dark" />
            <Reveal delay={0.15}>
              <p className="mt-6 text-[16.5px] leading-relaxed text-ink">
                Un equipo que te asesora antes de comprar, te acompaña en la entrega y te respalda después. Así trabajamos para emprendedores y empresas de alimentos de toda Colombia.
              </p>
              <Link href="/nosotros" className="btn-lux btn-lux-dark mt-9">
                Conoce a FECMO
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      <FullBleed
        image="/editorial/hero.jpg"
        position="70% 60%"
        label="Asesoría directa"
        title={["¿Qué quieres", "producir?"]}
        text="Cuéntanos tu proyecto y te recomendamos el equipo ideal. Te respondemos por WhatsApp."
        cta={{ href: buildWhatsAppLink("Hola, quiero asesoría para elegir el equipo ideal para mi negocio."), label: "Hablar con un asesor", external: true }}
        secondary={{ href: "/contacto", label: "Contacto" }}
        shade={0.5}
      />
    </>
  );
}
