"use client";

import Link from "next/link";
import { ProductShot } from "@/components/products/ProductShot";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/lib/types";
import { formatCOP } from "@/lib/products";
import { prettyTitle, productHref, productSubtitle } from "@/lib/format";
import { useCartStore } from "@/lib/cart-store";

/** Producto a lo Gucci: foto grande sobre blanco, sin tarjeta; la segunda foto aparece al pasar el mouse. */
export function ProductTile({
  product,
  priority = false,
  tall = false,
  showCategory = true,
}: {
  product: Product;
  priority?: boolean;
  tall?: boolean;
  showCategory?: boolean;
}) {
  const addItem = useCartStore((s) => s.addItem);
  const href = productHref(product);
  const title = prettyTitle(product.title);
  const subtitle = productSubtitle(product);
  const [a, b] = product.images;

  return (
    <article className="group relative flex h-full flex-col bg-white">
      <Link href={href} className={`relative block overflow-hidden bg-white ${tall ? "aspect-[4/5]" : "aspect-square"}`} aria-label={title}>
        {a && (
          <ProductShot
            src={a}
            alt={title}
            priority={priority}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={`transition-[transform,opacity] duration-[900ms] ease-out-quint group-hover:scale-[1.04] ${b ? "group-hover:opacity-0" : ""}`}
          />
        )}
        {b && (
          <ProductShot
            src={b}
            alt=""
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="scale-[1.03] opacity-0 transition-[transform,opacity] duration-[900ms] ease-out-quint group-hover:scale-100 group-hover:opacity-100"
          />
        )}
        {showCategory && <span className="lbl absolute left-4 top-4 text-[10.5px] text-ink-3">{product.category}</span>}
      </Link>
      <div className="flex items-start justify-between gap-3 px-4 pb-6 pt-1 sm:px-5">
        <Link href={href} className="min-w-0">
          <h3 className="text-[14.5px] font-medium leading-snug text-brand-navy-dark">{title}</h3>
          {subtitle && <p className="mt-0.5 line-clamp-1 text-[13px] text-ink-3">{subtitle}</p>}
          <p className="mt-1.5 text-[13.5px] text-ink-2">
            {product.price != null ? formatCOP(product.price) : "Precio a cotizar"}
          </p>
        </Link>
        {product.price != null && (
          <button
            type="button"
            aria-label={`Agregar ${title} al carrito`}
            onClick={() => {
              addItem(product);
              toast.success("Agregado al carrito", { description: title });
            }}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-line text-brand-navy-dark opacity-100 transition-all duration-300 hover:border-brand-navy-dark hover:bg-brand-navy-dark hover:text-white sm:opacity-0 sm:group-hover:opacity-100"
          >
            <Plus className="h-4 w-4" strokeWidth={1.6} />
          </button>
        )}
      </div>
    </article>
  );
}

/** Rejilla de borde a borde con líneas finas entre productos. */
export function TileGrid({ children, cols = 4 }: { children: React.ReactNode; cols?: 3 | 4 }) {
  return (
    <div className={`grid grid-cols-2 border-t border-line [&>*]:border-b [&>*]:border-r [&>*]:border-line ${cols === 4 ? "md:grid-cols-3 xl:grid-cols-4" : "md:grid-cols-3"}`}>
      {children}
    </div>
  );
}
