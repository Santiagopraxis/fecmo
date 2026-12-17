import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Phone } from "lucide-react";
import { CollectionHero } from "@/components/products/CollectionHero";
import { ProductShot } from "@/components/products/ProductShot";
import { ProductTile, TileGrid } from "@/components/products/ProductTile";
import { LineReveal, RevealImage } from "@/components/site/Motion";
import { Reveal } from "@/components/site/Reveal";
import { COMPANY } from "@/lib/company";
import { FEATURED } from "@/lib/featured";
import { formatCOP, getCategory, getCategoryFromPrice, getCategoryImage, getProductsByCategory } from "@/lib/products";
import { breadcrumbJsonLd, jsonLdString } from "@/lib/seo";
import { buildWhatsAppLink } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Laminadoras de arepas industriales",
  description:
    "Laminadoras de arepas fabricadas por Industrias FECMO en Armenia, Quindío. Te asesoramos para elegir el modelo según tu producción diaria. Envíos a toda Colombia.",
  alternates: { canonical: FEATURED.href },
  openGraph: { images: [FEATURED.heroImage] },
};

const WHATSAPP = buildWhatsAppLink(
  "Hola, quiero cotizar una laminadora de arepas.\n\n¿Cuántas arepas produzco al día?: \n¿De qué tamaño y grosor?: \n¿Con qué masa trabajo (maíz, harina, otra)?: \n¿Ciudad de entrega?: ",
);

/** Preguntas que hace un asesor para recomendar el modelo: el cliente llega con ellas listas al WhatsApp. */
const QUESTIONS = [
  { n: "01", q: "¿Cuántas arepas produces al día?", a: "Con tu producción actual y la que quieres alcanzar elegimos el modelo y la capacidad." },
  { n: "02", q: "¿De qué tamaño y grosor?", a: "El diámetro y el grosor de tu arepa definen la configuración de la máquina." },
  { n: "03", q: "¿Con qué masa trabajas?", a: "Maíz pelado, harina precocida u otra: cada masa se comporta distinto al laminar." },
];

/** Equipos del catálogo que completan una línea de producción de arepas. */
const LINE = [
  { slug: "molinos", step: "Antes", why: "Muele el maíz para tu masa." },
  { slug: "hornos-tipo-tunel", step: "Después", why: "Asa las arepas en banda continua." },
  { slug: "planchas", step: "O también", why: "Asado en plancha para menor volumen." },
];

export default function LaminadorasPage() {
  const models = getProductsByCategory(FEATURED.slug);
  const crumbsLd = breadcrumbJsonLd([{ name: "Inicio", path: "/" }, { name: "Catálogo", path: "/productos" }, { name: FEATURED.name }]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(crumbsLd) }} />
      <CollectionHero
        crumbs={[{ label: "Inicio", href: "/" }, { label: "Catálogo", href: "/productos" }, { label: FEATURED.short }]}
        label={FEATURED.badge}
        title={FEATURED.name}
        lead="El corazón de una línea de arepas: lámina pareja, arepas del mismo tamaño y menos mano de obra. Fabricadas en nuestro taller de Armenia."
        image={FEATURED.heroImage}
      />

      {/* Llamado principal */}
      <section className="border-b border-line bg-white">
        <div className="wrap flex flex-col gap-5 py-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xl text-[16px] leading-snug text-ink-2">
            Cada laminadora se configura según tu producción. Cuéntanos tres datos y un asesor te recomienda el modelo y te envía la cotización.
          </p>
          <div className="flex flex-wrap gap-2">
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="btn-lux btn-lux-dark">
              Cotizar por WhatsApp <ArrowUpRight className="h-4 w-4" />
            </a>
            <a href={`tel:+${COMPANY.whatsapp}`} className="btn-lux btn-lux-line">
              <Phone className="h-4 w-4" /> Llamar
            </a>
          </div>
        </div>
      </section>

      {/* Modelos (aparecen solos cuando se carguen en el catálogo) */}
      {models.length > 0 && (
        <section className="pt-20 sm:pt-24">
          <div className="wrap">
            <p className="lbl text-ink-3">{models.length} modelos</p>
            <LineReveal lines={["Elige tu laminadora"]} className="t-sec mt-3 text-brand-navy-dark" />
          </div>
          <div className="mt-10">
            <TileGrid>
              {models.map((p, i) => (
                <ProductTile key={p.id} product={p} priority={i < 2} showCategory={false} />
              ))}
            </TileGrid>
          </div>
        </section>
      )}

      {/* Cómo elegimos el modelo */}
      <section className="py-20 sm:py-28">
        <div className="wrap grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <RevealImage
              src={FEATURED.sceneImage}
              alt="Laminadora de arepas en acero inoxidable"
              position="72% 70%"
              sizes="(max-width: 1024px) 100vw, 50vw"
              quality={90}
              className="relative aspect-[4/3] overflow-hidden rounded-3xl"
            />
          </div>
          <div className="lg:col-span-6 lg:pt-4">
            <p className="lbl text-ink-3">Asesoría antes de comprar</p>
            <LineReveal lines={["Te ayudamos a elegir", "el modelo correcto."]} className="t-sec mt-3 text-brand-navy-dark" />
            <ol className="mt-8 divide-y divide-line border-y border-line">
              {QUESTIONS.map((x, i) => (
                <li key={x.n}>
                  <Reveal delay={i * 0.06} className="flex gap-5 py-5">
                    <span className="font-heading text-[15px] font-semibold text-brand-navy">{x.n}</span>
                    <span>
                      <span className="block font-heading text-[19px] font-semibold leading-tight text-brand-navy-dark">{x.q}</span>
                      <span className="mt-1.5 block text-[15px] leading-snug text-ink-2">{x.a}</span>
                    </span>
                  </Reveal>
                </li>
              ))}
            </ol>
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="btn-lux btn-lux-dark mt-8">
              Enviar mis datos por WhatsApp <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {/* Línea completa de arepas */}
      <section className="bg-paper-2 py-20 sm:py-28">
        <div className="wrap">
          <p className="lbl text-ink-3">Arma tu línea de producción</p>
          <LineReveal lines={["Todo para producir arepas,", "del maíz a la venta."]} className="t-sec mt-3 max-w-3xl text-brand-navy-dark" />
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {LINE.map((l, i) => {
              const cat = getCategory(l.slug);
              if (!cat) return null;
              const img = getCategoryImage(l.slug);
              const from = getCategoryFromPrice(l.slug);
              return (
                <Reveal key={l.slug} delay={i * 0.06}>
                  <Link href={`/productos/${l.slug}`} className="group block overflow-hidden rounded-3xl border border-line bg-white">
                    <div className="relative aspect-[4/3]">
                      {img && <ProductShot src={img} alt="" sizes="(max-width: 640px) 90vw, 30vw" pad="12%" className="transition-transform duration-700 group-hover:scale-[1.04]" />}
                      <span className="lbl absolute left-4 top-4 rounded-full bg-paper-2 px-3 py-1 text-[10.5px] text-brand-navy-dark">{l.step}</span>
                    </div>
                    <div className="flex items-end justify-between gap-4 border-t border-line p-5">
                      <span>
                        <span className="block font-heading text-[19px] font-semibold leading-tight text-brand-navy-dark">{cat.name}</span>
                        <span className="mt-1 block text-[14px] text-ink-2">{l.why}</span>
                        <span className="mt-1 block text-[13px] text-ink-3">
                          {cat.count} {cat.count === 1 ? "equipo" : "equipos"}
                          {from != null && <> · desde {formatCOP(from)}</>}
                        </span>
                      </span>
                      <ArrowRight className="h-5 w-5 shrink-0 text-brand-navy-dark transition-transform group-hover:translate-x-1" />
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
