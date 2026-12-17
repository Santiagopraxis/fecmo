import { COMPANY, SITE_URL } from "@/lib/company";

/** Datos de la empresa para Google (Organization + negocio local). Se inserta en todas las páginas. */
export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: COMPANY.brand,
        ...(COMPANY.legalName ? { legalName: COMPANY.legalName } : {}),
        ...(COMPANY.nit ? { taxID: COMPANY.nit } : {}),
        url: SITE_URL,
        logo: `${SITE_URL}/brand/fecmo-logo.png`,
        sameAs: [COMPANY.instagram, COMPANY.facebook],
        contactPoint: {
          "@type": "ContactPoint",
          telephone: `+${COMPANY.whatsapp}`,
          contactType: "customer service",
          areaServed: "CO",
          availableLanguage: "es",
          ...(COMPANY.email ? { email: COMPANY.email } : {}),
        },
      },
      {
        "@type": "Store",
        "@id": `${SITE_URL}/#store`,
        name: COMPANY.brand,
        description: "Fabricantes de maquinaria industrial en acero inoxidable, sobre pedido, para el sector de alimentos. Tienda en Armenia y envíos a toda Colombia.",
        url: SITE_URL,
        image: `${SITE_URL}/editorial/estudio.jpg`,
        telephone: `+${COMPANY.whatsapp}`,
        parentOrganization: { "@id": `${SITE_URL}/#organization` },
        address: {
          "@type": "PostalAddress",
          streetAddress: COMPANY.address,
          addressLocality: COMPANY.city,
          addressRegion: COMPANY.region,
          addressCountry: COMPANY.country,
        },
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
            opens: "08:00",
            closes: "17:00",
          },
        ],
        areaServed: { "@type": "Country", name: "Colombia" },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: COMPANY.brand,
        inLanguage: "es-CO",
        publisher: { "@id": `${SITE_URL}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/buscar?q={search_term_string}` },
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };
}

export function breadcrumbJsonLd(items: { name: string; path?: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      ...(it.path ? { item: `${SITE_URL}${it.path}` } : {}),
    })),
  };
}

/** JSON-LD seguro para meter en <script>: evita que un "</script>" en los datos rompa la página. */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
