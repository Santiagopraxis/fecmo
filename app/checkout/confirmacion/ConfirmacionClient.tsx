"use client";

import Link from "next/link";
import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { useCartStore } from "@/lib/cart-store";

function ConfirmacionContent() {
  const searchParams = useSearchParams();
  const reference = searchParams.get("reference") ?? searchParams.get("id");
  const clear = useCartStore((s) => s.clear);

  useEffect(() => {
    clear();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="wrap pb-28 pt-36 sm:pt-44">
      <div className="mx-auto max-w-2xl text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-teal text-brand-navy-dark">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
        <p className="eyebrow mt-8">Pedido recibido</p>
        <h1 className="display mt-5 text-[clamp(2.25rem,4.5vw,3.5rem)]">¡Gracias por tu pedido!</h1>
        <p className="mx-auto mt-5 max-w-md text-[16px] leading-relaxed text-ink-2">
          Estamos confirmando tu pago con Wompi. Te contactaremos por WhatsApp para coordinar la entrega.
        </p>
        {reference && (
          <p className="mt-6 inline-block rounded-full border border-line px-4 py-1.5 font-mono text-[11.5px] text-ink-2">
            Referencia: {reference}
          </p>
        )}
        <div className="mt-10">
          <Link href="/productos" className="btn-lux btn-lux-dark">
            Seguir explorando el catálogo <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function ConfirmacionClient() {
  return (
    <Suspense fallback={null}>
      <ConfirmacionContent />
    </Suspense>
  );
}
