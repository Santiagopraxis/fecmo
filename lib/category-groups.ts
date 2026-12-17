export type CategoryGroup = {
  /** Nombre completo de la familia. */
  name: string;
  /** Nombre corto para el menú. */
  short: string;
  /** Una línea que explica qué hay dentro. */
  blurb: string;
  /** Foto de ambiente para la familia, si existe. */
  image?: string;
  slugs: string[];
};

/** Las 24 categorías agrupadas en familias pensadas desde lo que busca el cliente:
 * primero el tipo de equipo, después el negocio. El orden de cada lista es el de importancia. */
export const CATEGORY_GROUPS: CategoryGroup[] = [
  {
    name: "Hornos",
    short: "Hornos",
    blurb: "Panaderos, rotatorios, túneles para arepas, pollos, pizza y más.",
    image: "/editorial/arepas.jpg",
    slugs: [
      "hornos-panaderos",
      "hornos-rotatorios-de-panaderia",
      "hornos-tipo-tunel",
      "hornos-para-pollos",
      "hornos-para-pizza",
      "hornos-lechoneros",
      "hornos-multiusos",
    ],
  },
  {
    name: "Cocción y fritura",
    short: "Cocción",
    blurb: "Estufas, fogones de leña, planchas, asadores, ollas y freidoras.",
    image: "/editorial/asadero.jpg",
    slugs: ["estufas", "fogones-de-lena", "planchas", "asadores-y-parrillas", "ollas", "freidoras"],
  },
  {
    name: "Procesamiento",
    short: "Procesamiento",
    blurb: "Laminadoras de arepas, molinos, procesadores de carnes, licuadoras y deshidratadores.",
    image: "/editorial/molino-industrial.jpg",
    slugs: ["molinos", "procesadores-de-carnes", "licuadoras", "deshidratadores"],
  },
  {
    name: "Panadería",
    short: "Panadería",
    blurb: "Cuartos de crecimiento y bandejas para tu producción de pan.",
    image: "/editorial/panaderia.jpg",
    slugs: ["cuartos-de-crecimiento", "bandejas"],
  },
  {
    name: "Utensilios y básculas",
    short: "Utensilios",
    blurb: "Básculas, tablas en acero, topineras y utensilios de cocina.",
    image: "/editorial/horno-detalle.jpg",
    slugs: ["basculas", "tablas-de-acero", "utensilios", "topineras"],
  },
  {
    name: "Importados",
    short: "Importados",
    blurb: "Equipos importados que complementan nuestra fabricación.",
    image: "/editorial/hero.jpg",
    slugs: ["importados"],
  },
];

export function getGroupForCategory(slug: string): CategoryGroup | undefined {
  return CATEGORY_GROUPS.find((g) => g.slugs.includes(slug));
}
