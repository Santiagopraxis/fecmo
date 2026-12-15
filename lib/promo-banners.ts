export type PromoBanner = {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  href: string;
  /** Ruta a una imagen (ej. generada en Flow) para reemplazar el fondo
   * degradado por defecto. Deja en null mientras no haya imagen real. */
  image: string | null;
};

// Edita/agrega banners aqui. Para agregar una imagen nueva, guardala en
// public/editorial/ (idealmente ~2000 px de ancho) y pon la ruta en `image` (ej. "/editorial/mi-imagen.jpg").
export const PROMO_BANNERS: PromoBanner[] = [
  {
    id: "producto-semana",
    eyebrow: "Producto de la semana",
    title: "Hornos panaderos de alto rendimiento",
    subtitle: "Acero inoxidable industrial, garantía en soldaduras y despacho a toda Colombia.",
    ctaLabel: "Ver hornos panaderos",
    href: "/productos/hornos-panaderos",
    image: "/editorial/horno-detalle.jpg",
  },
  {
    id: "molinos",
    eyebrow: "Destacado",
    title: "Molinos industriales para tu negocio",
    subtitle: "Alta capacidad de molienda, construidos para uso intensivo todos los días.",
    ctaLabel: "Ver molinos",
    href: "/productos/molinos",
    image: "/editorial/molino-industrial.jpg",
  },
  {
    id: "laminadoras",
    eyebrow: "Especializados",
    title: "Laminadoras de arepas",
    subtitle: "Equipos especializados para producción de arepas a escala. Consúltanos.",
    ctaLabel: "Consultar disponibilidad",
    href: "/contacto",
    image: "/editorial/laminadora-arepas.jpg",
  },
];
