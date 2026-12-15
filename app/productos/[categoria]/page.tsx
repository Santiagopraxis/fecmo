import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllCategories, getCategory, getCategoryImage, getProductsByCategory } from "@/lib/products";
import { CATEGORY_GROUPS } from "@/lib/category-groups";
import { CollectionHero } from "@/components/products/CollectionHero";
import { LuxGrid } from "@/components/products/LuxGrid";
import { CATEGORY_BANNERS } from "@/lib/category-banners";

export function generateStaticParams() {
  return getAllCategories().map((c) => ({ categoria: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ categoria: string }> }): Promise<Metadata> {
  const { categoria } = await params;
  const category = getCategory(categoria);
  if (!category) return {};
  return {
    title: category.name,
    description: `${category.count} equipos de ${category.name.toLowerCase()} fabricados por Industrias FECMO. Envíos a toda Colombia.`,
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

  return (
    <>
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
