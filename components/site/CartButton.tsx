"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCartStore } from "@/lib/cart-store";
import { useMounted } from "@/lib/use-mounted";

export function CartButton() {
  const totalItems = useCartStore((s) => s.totalItems());
  const mounted = useMounted();
  const count = mounted ? totalItems : 0;

  return (
    <Link
      href="/carrito"
      aria-label={count > 0 ? `Ver carrito (${count})` : "Ver carrito"}
      className="relative -mr-1 inline-flex h-10 items-center justify-center gap-1.5 rounded-full px-2.5 text-brand-navy-dark transition-colors hover:bg-paper-2"
    >
      <ShoppingBag className="h-5 w-5" strokeWidth={1.7} />
      {count > 0 && (
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-teal px-1.5 font-mono text-[10px] font-medium text-brand-navy-dark">
          {count}
        </span>
      )}
    </Link>
  );
}
