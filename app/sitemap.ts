import type { MetadataRoute } from "next";
import { getAllCategories, getAllProducts } from "@/lib/products";
import { isLegalReady, SITE_URL } from "@/lib/company";
import { FEATURED } from "@/lib/featured";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/productos`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/nosotros`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/contacto`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
  ];
  pages.push({ url: `${SITE_URL}${FEATURED.href}`, lastModified: now, changeFrequency: "weekly", priority: 0.9 });
  for (const c of getAllCategories()) {
    pages.push({ url: `${SITE_URL}/productos/${c.slug}`, lastModified: now, changeFrequency: "weekly", priority: 0.8 });
  }
  for (const p of getAllProducts()) {
    pages.push({
      url: `${SITE_URL}/productos/${p.categorySlug}/${p.slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
      images: p.images.slice(0, 3).map((src) => `${SITE_URL}${src}`),
    });
  }
  if (isLegalReady()) {
    for (const path of ["/terminos", "/privacidad", "/envios-garantia-devoluciones", "/pqr"]) {
      pages.push({ url: `${SITE_URL}${path}`, lastModified: now, changeFrequency: "yearly", priority: 0.3 });
    }
  }
  return pages;
}
