"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Minus, Plus } from "lucide-react";
import { useCartStore } from "@/lib/cart-store";
import { formatCOP } from "@/lib/products";
import { prettyTitle } from "@/lib/format";
import { useMounted } from "@/lib/use-mounted";
import { Breadcrumbs } from "@/components/site/PageIntro";

export default function CarritoClient() {
  const items = useCartStore((s) => s.items);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const totalPrice = useCartStore((s) => s.totalPrice());
  const totalItems = useCartStore((s) => s.totalItems());
  const mounted = useMounted();

  if (!mounted) return <div className="min-h-[60vh]" />;

  if (items.length === 0) {
    return (
      <div className="wrap pb-16 pt-32 sm:pt-36">
        <Breadcrumbs items={[{ label: "Inicio", href: "/" }, { label: "Carrito" }]} />
        <div className="mx-auto mt-16 max-w-xl pb-4 text-center">
          <p className="eyebrow">Carrito</p>
          <h1 className="display mt-5 text-[clamp(2.25rem,4.5vw,3.5rem)]">Tu carrito está vacío.</h1>
          <p className="mt-5 text-[16px] leading-relaxed text-ink-2">
            Explora el catálogo y agrega los equipos que necesitas para tu negocio.
          </p>
          <Link href="/productos" className="btn-lux btn-lux-dark mt-8">
            Ver catálogo <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="wrap pb-28 pt-32 sm:pt-36">
      <Breadcrumbs items={[{ label: "Inicio", href: "/" }, { label: "Carrito" }]} />
      <div className="mt-10 flex items-end justify-between gap-4 sm:mt-14">
        <h1 className="display text-[clamp(2.5rem,5vw,4rem)]">Carrito</h1>
        <p className="pb-2 text-[14px] text-ink-2">
          {totalItems} {totalItems === 1 ? "equipo" : "equipos"}
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12">
        <ul className="border-t border-ink lg:col-span-8">
          {items.map((item) => {
            const title = prettyTitle(item.title);
            const href = `/productos/${item.categorySlug}/${item.slug}`;
            return (
              <li key={item.productId} className="flex gap-4 border-b border-line py-6 sm:gap-6">
                <Link href={href} className="stage relative h-28 w-24 shrink-0 rounded-md sm:h-36 sm:w-32">
                  {item.image && <Image src={item.image} alt={title} fill sizes="128px" className="object-contain p-3" />}
                </Link>
                <div className="flex flex-1 flex-col justify-between gap-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <Link href={href} className="text-[17px] font-medium tracking-[-0.015em] text-ink">
                        <span className="link-u">{title}</span>
                      </Link>
                      <p className="mt-1 font-mono text-[12px] text-ink-2">{formatCOP(item.price)} c/u</p>
                    </div>
                    <p className="font-mono text-[13.5px] text-ink">{formatCOP((item.price ?? 0) * item.quantity)}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 items-center border border-line">
                      <button
                        aria-label="Disminuir"
                        onClick={() => setQuantity(item.productId, item.quantity - 1)}
                        className="flex h-10 w-10 items-center justify-center text-ink"
                      >
                        <Minus className="h-3.5 w-3.5" strokeWidth={1.8} />
                      </button>
                      <span className="w-6 text-center font-mono text-[13px] text-ink">{item.quantity}</span>
                      <button
                        aria-label="Aumentar"
                        onClick={() => setQuantity(item.productId, item.quantity + 1)}
                        className="flex h-10 w-10 items-center justify-center text-ink"
                      >
                        <Plus className="h-3.5 w-3.5" strokeWidth={1.8} />
                      </button>
                    </div>
                    <button
                      onClick={() => removeItem(item.productId)}
                      className="link-u text-[13px] text-ink-2 transition-colors hover:text-ink"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <aside className="lg:col-span-4">
          <div className="rounded-md bg-paper-3 p-6 ring-1 ring-line sm:p-8 lg:sticky lg:top-28">
            <p className="eyebrow">Resumen</p>
            <dl className="mt-5 space-y-3 text-[14.5px]">
              <div className="flex justify-between text-ink-2">
                <dt>Subtotal</dt>
                <dd className="font-mono text-[13.5px] text-ink">{formatCOP(totalPrice)}</dd>
              </div>
              <div className="flex justify-between text-ink-2">
                <dt>Envío</dt>
                <dd className="text-[13.5px]">Se calcula al confirmar</dd>
              </div>
            </dl>
            <div className="mt-5 flex items-baseline justify-between border-t border-line pt-5">
              <span className="text-[15px] text-ink">Total</span>
              <span className="text-[30px] font-bold tracking-[-0.035em] text-ink">{formatCOP(totalPrice)}</span>
            </div>
            <Link href="/checkout" className="btn-lux btn-lux-dark mt-6 w-full">
              Ir a pagar <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/productos" className="link-u mx-auto mt-4 block w-fit text-[13.5px] text-ink-2 hover:text-ink">
              Seguir comprando
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
