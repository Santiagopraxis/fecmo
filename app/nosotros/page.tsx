import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/site/PageIntro";
import { Reveal } from "@/components/site/Reveal";
import { FullBleed } from "@/components/site/FullBleed";
import { LineReveal, RevealImage, ScrollWords } from "@/components/site/Motion";

export const metadata: Metadata = {
  title: "Nosotros",
  description:
    "Industrias FECMO — Equipos industriales para emprendedores y empresas del sector de alimentos en Colombia: asesoría, venta, envío y garantía, con tienda en Armenia, Quindío.",
  alternates: { canonical: "/nosotros" },
};

const VALUES = [
  { n: "01", title: "Asesoría experta", text: "Te ayudamos a elegir el equipo según lo que produces hoy y lo que quieres producir mañana." },
  { n: "02", title: "Garantía real", text: "Cada equipo tiene garantía, y nosotros la gestionamos por ti con el fabricante." },
  { n: "03", title: "Para emprendedores", text: "Acompañamos negocios de alimentos, desde una arepería de barrio hasta una panadería industrial." },
  { n: "04", title: "Fabricantes de confianza", text: "Trabajamos con fabricantes nacionales y de importación que conocemos y respaldamos." },
];

const TEAM = ["adrian.jpg", "Karine.jpg", "madre.jpg", "paola.jpg", "yo.jpg", "05.jpg", "08.jpg", "10.jpg", "paola2.jpg"];

export default function NosotrosPage() {
  return (
    <>
      <header className="relative isolate flex h-[100svh] min-h-[620px] items-end overflow-hidden text-white">
        <RevealImage src="/editorial/equipo.jpg" alt="Equipo de Industrias FECMO" position="50% 35%" priority quality={90} sizes="(max-width: 1024px) 200vw, 100vw" className="absolute inset-0 -z-20" parallax={8} />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-navy-dark/90 via-brand-navy-dark/20 to-transparent" />
        <div className="w-full px-5 pb-14 sm:px-8 sm:pb-16 lg:px-12">
          <Breadcrumbs items={[{ label: "Inicio", href: "/" }, { label: "Nosotros" }]} light />
          <p className="lbl mt-6 text-white/75">Industrias FECMO · Armenia, Quindío</p>
          <LineReveal as="h1" immediate delay={0.45} lines={["Nuestra mayor", "fortaleza es", "nuestra gente."]} className="t-giant t-photo mt-3 max-w-[14ch] text-white" />
        </div>
      </header>

      <section className="py-28 sm:py-40">
        <div className="wrap grid grid-cols-1 gap-10 lg:grid-cols-12">
          <p className="lbl text-ink-3 lg:col-span-3">Quiénes somos</p>
          <ScrollWords
            className="font-heading text-[clamp(1.8rem,3.4vw,3.2rem)] font-medium leading-[1.14] tracking-[-0.02em] text-brand-navy-dark lg:col-span-9"
            text="Ayudamos a productores de arepas, panaderías y negocios de comida a encontrar los equipos que necesitan para crecer. Elegimos cada máquina con fabricantes de confianza y te acompañamos antes, durante y después de la compra."
          />
        </div>
      </section>

      {/* Dos fotos grandes lado a lado */}
      <section className="grid grid-cols-1 gap-1 md:grid-cols-2">
        <RevealImage src="/editorial/horno-detalle.jpg" sizes="(max-width: 768px) 200vw, 80vw" className="relative h-[80svh] min-h-[480px]" from="left" />
        <RevealImage src="/editorial/panaderia.jpg" sizes="(max-width: 768px) 200vw, 80vw" className="relative h-[80svh] min-h-[480px]" from="right" />
      </section>

      <section className="py-24 sm:py-32">
        <div className="wrap grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
          {VALUES.map((v, i) => (
            <Reveal key={v.title} delay={i * 0.07} className="border-t border-brand-navy-dark pt-6">
              <p className="lbl text-ink-3">{v.n}</p>
              <h2 className="mt-6 font-heading text-[clamp(1.5rem,2vw,1.9rem)] font-semibold leading-tight text-brand-navy-dark">{v.title}</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-2">{v.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-paper-2 py-24 sm:py-32">
        <div className="wrap flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="lbl text-ink-3">El equipo</p>
            <LineReveal lines={["Las manos detrás", "de cada equipo."]} className="t-big mt-3 text-brand-navy-dark" />
          </div>
          <Link href="/productos" className="btn-lux btn-lux-dark self-start sm:self-auto">
            Ver nuestros equipos
          </Link>
        </div>
        <div className="no-scrollbar mt-14 flex snap-x snap-mandatory gap-1 overflow-x-auto">
          {TEAM.map((file, i) => (
            <Reveal key={file} delay={Math.min(i, 5) * 0.06} y={40} className="relative aspect-[3/4] w-[70vw] shrink-0 snap-start overflow-hidden sm:w-[32vw] lg:w-[24vw]">
              <Image src={`/team/${file}`} alt="Integrante del equipo FECMO" fill sizes="(max-width: 640px) 94vw, (max-width: 1024px) 43vw, 32vw" className="object-cover transition-transform duration-[1.2s] ease-out-quint hover:scale-[1.04]" />
            </Reveal>
          ))}
        </div>
      </section>

      <FullBleed
        image="/editorial/arepas.jpg"
        label="Hecho para tu producción"
        title={["Te ayudamos a elegir", "la capacidad correcta."]}
        text="Para lo que produces hoy y para lo que quieres producir mañana."
        cta={{ href: "/productos", label: "Explorar el catálogo" }}
        align="bottom-left"
      />
    </>
  );
}
