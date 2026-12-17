import Link from "next/link";
import Image from "next/image";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { CATEGORY_GROUPS } from "@/lib/category-groups";
import type { Category } from "@/lib/types";
import { FooterCta } from "@/components/site/FooterCta";
import { COMPANY, isLegalReady } from "@/lib/company";
import { FEATURED } from "@/lib/featured";
import { paymentsStatus } from "@/lib/wompi";

export function Footer({ categories }: { categories: Category[] }) {
  const bySlug = new Map(categories.map((c) => [c.slug, c]));
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto">
      <FooterCta />

      <div className="border-t border-line bg-white">
        <div className="wrap grid grid-cols-2 gap-x-6 gap-y-12 py-16 md:grid-cols-4 lg:grid-cols-12">
          <div className="col-span-2 md:col-span-4 lg:col-span-4">
            <Image src="/brand/fecmo-logo.png" alt="Industrias FECMO" width={900} height={352} className="h-12 w-auto" />
            <p className="mt-5 max-w-xs text-[15px] leading-relaxed text-ink-2">
              Equipos industriales para el sector de alimentos: asesoría, venta y envío a toda Colombia. Visítanos en nuestra tienda de Armenia, Quindío.
            </p>
            <a
              href={buildWhatsAppLink("Hola, quiero más información sobre los equipos de Industrias FECMO.")}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-lux btn-lux-dark mt-6"
            >
              Escríbenos por WhatsApp
            </a>
          </div>

          {CATEGORY_GROUPS.slice(0, 3).map((group) => (
            <div key={group.name} className="lg:col-span-2">
              <p className="font-heading text-[16px] font-semibold text-brand-navy-dark">{group.name}</p>
              <ul className="mt-4 space-y-2.5">
                {group.name === FEATURED.group && (
                  <li>
                    <Link href={FEATURED.href} className="text-[14.5px] font-medium text-brand-navy-dark transition-colors hover:text-brand-navy">
                      {FEATURED.name}
                    </Link>
                  </li>
                )}
                {group.slugs.slice(0, group.name === FEATURED.group ? 4 : 5).map((slug) => {
                  const cat = bySlug.get(slug);
                  if (!cat) return null;
                  return (
                    <li key={slug}>
                      <Link href={`/productos/${slug}`} className="text-[14.5px] text-ink-2 transition-colors hover:text-brand-navy-dark">
                        {cat.name}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

          <div className="lg:col-span-2">
            <p className="font-heading text-[16px] font-semibold text-brand-navy-dark">Tienda en Armenia</p>
            <ul className="mt-4 space-y-2.5 text-[14.5px] text-ink-2">
              <li>
                Cra 19a #17-24
                <br />
                Armenia, Quindío
              </li>
              <li>Lunes a sábado · 8 a. m. – 5 p. m.</li>
              <li>
                <Link href="/contacto" className="transition-colors hover:text-brand-navy-dark">Contacto</Link>
              </li>
              <li>
                <Link href="/nosotros" className="transition-colors hover:text-brand-navy-dark">Nosotros</Link>
              </li>
              <li className="flex gap-4 pt-1">
                <a href="https://instagram.com/industrias.fecmo" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-brand-navy-dark">
                  Instagram
                </a>
                <a href="https://facebook.com/industrias.fecmo" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-brand-navy-dark">
                  Facebook
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="wrap flex flex-col gap-2 border-t border-line py-6 text-[13px] text-ink-3 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {COMPANY.legalName ?? "Industrias FECMO"}
            {COMPANY.nit ? ` · NIT ${COMPANY.nit}` : ""}
          </p>
          {isLegalReady() && (
            <nav aria-label="Información legal" className="flex flex-wrap gap-x-4 gap-y-1">
              <Link href="/terminos" className="hover:text-brand-navy-dark">Términos</Link>
              <Link href="/privacidad" className="hover:text-brand-navy-dark">Datos personales</Link>
              <Link href="/envios-garantia-devoluciones" className="hover:text-brand-navy-dark">Envíos y garantía</Link>
              <Link href="/pqr" className="hover:text-brand-navy-dark">PQR</Link>
              <a href="https://www.sic.gov.co" target="_blank" rel="noopener noreferrer" className="hover:text-brand-navy-dark">SIC</a>
            </nav>
          )}
          <p>{paymentsStatus().enabled ? "Pagos seguros con Wompi · " : ""}Envíos a toda Colombia</p>
        </div>
      </div>
    </footer>
  );
}
