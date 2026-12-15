import type { Metadata } from "next";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { Breadcrumbs } from "@/components/site/PageIntro";
import { LineReveal, RevealImage } from "@/components/site/Motion";
import { Reveal } from "@/components/site/Reveal";
import { ContactForm } from "./ContactForm";

export const metadata: Metadata = {
  title: "Contacto",
  description:
    "Contáctanos: Cra 19a #17-24, Armenia, Quindío. WhatsApp +57 317 588 2755. Síguenos en @industrias.fecmo.",
  alternates: { canonical: "/contacto" },
};

const INFO = [
  { label: "Taller", lines: ["Cra 19a #17-24", "Armenia, Quindío, Colombia"] },
  { label: "Horario", lines: ["Lunes a sábado", "8:00 a. m. – 5:00 p. m."] },
];

export default function ContactoPage() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2">
      {/* Foto fija a la izquierda */}
      <div className="relative h-[60svh] lg:sticky lg:top-0 lg:h-screen">
        <RevealImage src="/editorial/estudio.jpg" alt="Horno panadero FECMO" priority sizes="(max-width: 1024px) 220vw, 90vw" className="absolute inset-0" from="left" parallax={0} />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-navy-dark/70 via-transparent to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-10">
          <p className="lbl text-white/70">WhatsApp</p>
          <a
            href={buildWhatsAppLink("Hola, quiero más información sobre los equipos de Industrias FECMO.")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-block font-heading text-[clamp(1.9rem,3vw,2.8rem)] font-semibold tracking-[-0.02em] underline-offset-8 hover:underline"
          >
            +57 317 588 2755
          </a>
        </div>
      </div>

      {/* Formulario */}
      <div className="px-5 pb-24 pt-12 sm:px-10 lg:px-16 lg:pt-36 xl:px-24">
        <Breadcrumbs items={[{ label: "Inicio", href: "/" }, { label: "Contacto" }]} />
        <p className="lbl mt-10 text-ink-3">Contacto</p>
        <LineReveal as="h1" immediate delay={0.4} lines={["Hablemos de", "tu proyecto."]} className="t-big mt-3 text-brand-navy-dark" />
        <Reveal delay={0.2} y={14}>
          <p className="mt-5 max-w-md text-[16.5px] leading-relaxed text-ink-2">
            Llena estos datos y abrimos WhatsApp con tu mensaje listo para enviar. Te respondemos rápido.
          </p>
        </Reveal>

        <Reveal delay={0.3} className="mt-10 max-w-xl">
          <ContactForm />
        </Reveal>

        <dl className="mt-16 grid max-w-xl grid-cols-1 gap-8 border-t border-line pt-8 sm:grid-cols-3">
          {INFO.map((item) => (
            <div key={item.label}>
              <dt className="lbl text-ink-3">{item.label}</dt>
              <dd className="mt-2 text-[15px] leading-relaxed text-ink">
                {item.lines.map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </dd>
            </div>
          ))}
          <div>
            <dt className="lbl text-ink-3">Redes</dt>
            <dd className="mt-2 flex flex-col text-[15px] text-ink">
              <a href="https://instagram.com/industrias.fecmo" target="_blank" rel="noopener noreferrer" className="w-fit hover:text-brand-navy-dark hover:underline">
                Instagram
              </a>
              <a href="https://facebook.com/industrias.fecmo" target="_blank" rel="noopener noreferrer" className="w-fit hover:text-brand-navy-dark hover:underline">
                Facebook
              </a>
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
