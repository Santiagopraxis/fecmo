"use client";

import { useState } from "react";
import { ArrowUpRight, Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/lib/types";
import { useCartStore } from "@/lib/cart-store";
import { prettyTitle } from "@/lib/format";
import { buildWhatsAppLink, productQuoteMessage } from "@/lib/whatsapp";

export function AddToCartPanel({ product }: { product: Product }) {
  const [qty, setQty] = useState(1);
  const addItem = useCartStore((s) => s.addItem);
  const title = prettyTitle(product.title);
  const canBuy = product.price != null;

  return (
    <div className="flex flex-col gap-3">
      {canBuy && (
        <div className="flex gap-3">
          <div className="flex h-12 items-center border border-line">
            <button
              aria-label="Disminuir cantidad"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="flex h-12 w-11 items-center justify-center text-ink transition-colors hover:text-brand-navy"
            >
              <Minus className="h-3.5 w-3.5" strokeWidth={1.8} />
            </button>
            <span className="w-7 text-center text-[15px] font-medium text-brand-navy-dark" aria-live="polite">
              {qty}
            </span>
            <button
              aria-label="Aumentar cantidad"
              onClick={() => setQty((q) => q + 1)}
              className="flex h-12 w-11 items-center justify-center text-ink transition-colors hover:text-brand-navy"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.8} />
            </button>
          </div>

          <button
            onClick={() => {
              addItem(product, qty);
              toast.success("Agregado al carrito", { description: `${title} × ${qty}` });
            }}
            className="btn-lux btn-lux-dark h-12 min-w-0 flex-1 whitespace-nowrap px-3 max-[380px]:text-[11px] max-[380px]:tracking-[0.1em]"
          >
            Agregar al carrito
          </button>
        </div>
      )}

      <a
        href={buildWhatsAppLink(productQuoteMessage(product.title))}
        target="_blank"
        rel="noopener noreferrer"
        className={canBuy ? "btn-lux btn-lux-line h-12 w-full" : "btn-lux btn-lux-dark h-12 w-full"}
      >
        {canBuy ? "Cotizar por WhatsApp" : "Solicitar precio por WhatsApp"} <ArrowUpRight className="h-4 w-4" />
      </a>
    </div>
  );
}
