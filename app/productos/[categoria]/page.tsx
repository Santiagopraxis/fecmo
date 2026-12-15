import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllCategories, getCategory, getCategoryImage, getProductsByCategory } from "@/lib/products";
import { CATEGORY_GROUPS } from "@/lib/category-groups";
import { CollectionHero } from "@/components/products/CollectionHero";
import { LuxGrid } from "@/components/products/LuxGrid";
import { CATEGORY_BANNERS } from "@/lib/category-banners";
import { breadcrumbJsonLd, jsonLdString } from "@/lib/seo";

export function generateStaticParams() {
  return getAllCategories().map((c) => ({ categoria: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ categoria: string }> }): Promise<Metadata> {
  const { categoria } = await params;
  const category = getCategory(categoria);
  if (!category) return {};
  return {
    title: category.slug === "importados" ? "Equipos importados" : `${category.name} industriales`,
    description:
      category.slug === "importados"
        ? `${category.count} equipos importados para negocios de alimentos, con garantía y envío a toda Colombia desde Industrias FECMO.`
        : `${category.count} modelos de ${category.name.toLowerCase()} fabricados en acero por Industrias FECMO en Armenia, Quindío. Precios y envío a toda Colombia.`,
    alternates: { canonical: `/productos/${category.slug}` },
    openGraph: { images: getCategoryImage(category.slug) ? [getCategoryImage(category.slug)!] : undefined },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ categoria: string }> }) {
  const { categoria } = await params;
  const category = getCategory(categoria);
  if (!category) notFound();

  const categories = getAllCategories();
  const products = getProductsByCategory(categoria);
  const group = CATEGORY_GROUPS.find((g) => g.slugs.includes(categoria));

  const siblings = (group?.slugs ?? [categoria]).map((slug) => categories.find((c) => c.slug === slug)).filter((c): c is NonNullable<typeof c> => Boolean(c));
  const lead =
    categoria === "importados"
      ? `${category.count} equipos importados que complementan nuestra línea de fabricación, con envío a toda Colombia.`
      : `${category.count} ${category.count === 1 ? "equipo" : "equipos"} de ${category.name.toLowerCase()} fabricados en nuestro taller, con envío a toda Colombia.`;

  const crumbsLd = breadcrumbJsonLd([
    { name: "Inicio", path: "/" },
    { name: "Catálogo", path: "/productos" },
    { name: category.name },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(crumbsLd) }} />
      <CollectionHero
        crumbs={[
          { label: "Inicio", href: "/" },
          { label: "Catálogo", href: "/productos" },
          ...(group && group.name !== category.name ? [{ label: group.name, href: `/productos#${group.slugs[0]}` }] : []),
          { label: category.name },
        ]}
        label={group && group.name !== category.name ? group.name : "Catálogo FECMO"}
        title={category.name}
        lead={lead}
        image={CATEGORY_BANNERS[categoria]}
        productImage={getCategoryImage(categoria)}
      />
      <div className="pb-24">
        <LuxGrid
          showCategory={false}
          products={products}
          tabs={siblings.map((c) => ({ href: `/productos/${c.slug}`, label: `${c.name} · ${c.count}`, active: c.slug === categoria }))}
        />
      </div>
    </>
  );
}
