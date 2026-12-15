"use client";

import Link from "next/link";
import Image from "next/image";
import { ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/lib/types";
import { formatCOP } from "@/lib/products";
import { prettyTitle, productHref, productSubtitle } from "@/lib/format";
import { useCartStore } from "@/lib/cart-store";

/** Tarjeta de producto estilo tienda premium: foto sobre blanco, etiqueta, nombre y precio. */
export function ProductCard({
  product,
  priority = false,
  showCategory = true,
  badge,
}: {
  product: Product;
  index?: number;
  priority?: boolean;
  showCategory?: boolean;
  badge?: string;
}) {
  const addItem = useCartStore((s) => s.addItem);
  const href = productHref(product);
  const title = prettyTitle(product.title);
  const subtitle = productSubtitle(product);

  return (
    <article className="group relative flex h-full flex-col">
      <Link href={href} className="stage block aspect-square transition-[border-color,box-shadow] duration-500 group-hover:border-brand-navy/25 group-hover:shadow-[0_24px_48px_-28px_rgba(6,44,71,0.35)]" aria-label={title}>
        {product.images[0] ? (
          <Image
            src={product.images[0]}
            alt={title}
            fill
            priority={priority}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-contain p-[9%] transition-transform duration-[900ms] ease-out-quint group-hover:scale-[1.04]"
          />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center text-[13px] text-ink-3">Sin imagen</span>
        )}
        <span className="absolute left-3 top-3 flex flex-wrap gap-1.5 sm:left-3.5 sm:top-3.5">
          {badge && (
            <span className="rounded-full bg-brand-navy-dark px-2.5 py-1 text-[11px] font-medium leading-none text-white">{badge}</span>
          )}
          {showCategory && (
            <span className="rounded-full border border-line bg-white px-2.5 py-1 text-[11px] font-medium leading-none text-ink-2">
              {product.category}
            </span>
          )}
        </span>
      </Link>

      <div className="mt-4 flex flex-1 items-start justify-between gap-3">
        <Link href={href} className="flex min-w-0 flex-1 flex-col">
          <h3 className="font-heading text-[17px] font-semibold leading-snug text-brand-navy-dark sm:text-[18.5px]">{title}</h3>
          {subtitle && <p className="mt-0.5 line-clamp-1 text-[13.5px] text-ink-2">{subtitle}</p>}
          <p className="mt-2 text-[15.5px] font-medium text-brand-navy-dark">
            {product.price != null ? formatCOP(product.price) : <span className="text-brand-teal-dark">Precio a cotizar</span>}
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
            className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line text-brand-navy-dark transition-colors duration-300 hover:border-brand-navy-dark hover:bg-brand-navy-dark hover:text-white"
          >
            <ShoppingBag className="h-[17px] w-[17px]" strokeWidth={1.6} />
          </button>
        )}
      </div>
    </article>
  );
}
