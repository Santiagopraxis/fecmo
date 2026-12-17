/**
 * Equipo estrella de FECMO. Todavía no tiene modelos cargados en el catálogo (no venían en los
 * catálogos PDF ni en el costeo): se muestra con su propia página de asesoría y cotización.
 * Cuando FECMO entregue modelos, fotos y precios, se agregan a data/products.json con
 * categorySlug "laminadoras-de-arepas" y aparecen en la página automáticamente.
 */
export const FEATURED = {
  slug: "laminadoras-de-arepas",
  name: "Laminadoras de arepas",
  short: "Laminadoras",
  badge: "Equipo estrella",
  href: "/productos/laminadoras-de-arepas",
  image: "/editorial/laminadora-arepas.jpg",
  heroImage: "/editorial/laminadora-arepas.jpg",
  /** Foto de ambiente (máquina con montañas del Quindío) para secciones internas. */
  sceneImage: "/editorial/laminadora-hero.jpg",
  line: "Arepas parejas, una tras otra. Fabricada sobre pedido según tu producción.",
  /** Familia del menú donde también aparece. */
  group: "Procesamiento",
  keywords: ["laminadora", "laminadoras", "laminar", "lamina", "arepa", "arepas", "masa"],
};

export function matchesFeatured(query: string): boolean {
  const q = query
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
  if (q.length < 3) return false;
  return FEATURED.keywords.some((k) => k.startsWith(q) || q.split(/\s+/).some((t) => t.length > 2 && k.startsWith(t)));
}
