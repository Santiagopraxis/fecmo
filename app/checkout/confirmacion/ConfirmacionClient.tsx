"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Check, Clock, X } from "lucide-react";
import { useCartStore } from "@/lib/cart-store";
import { formatCOP } from "@/lib/products";
import { buildWhatsAppLink } from "@/lib/whatsapp";

type Status = "LOADING" | "APPROVED" | "PENDING" | "DECLINED" | "VOIDED" | "ERROR" | "NOT_FOUND";
type Result = { status: Status; reference?: string; amount?: number; method?: string | null };

function ConfirmacionContent() {
  const params = useSearchParams();
  const id = params.get("id");
  const clear = useCartStore((s) => s.clear);
  const [result, setResult] = useState<Result>({ status: id ? "LOADING" : "NOT_FOUND" });

  // Consulta el estado real en Wompi; si está pendiente (PSE, Nequi) vuelve a preguntar unos minutos.
  useEffect(() => {
    if (!id) return;
    let stop = false;
    let tries = 0;
    async function check() {
      tries++;
      const res = await fetch(`/api/checkout/status?id=${encodeURIComponent(id!)}`, { cache: "no-store" }).catch(() => null);
      const data = res?.ok ? ((await res.json()) as Result) : null;
      if (stop) return;
      if (!data) {
        setResult({ status: tries > 3 ? "NOT_FOUND" : "LOADING" });
      } else {
        setResult(data);
        if (data.status === "APPROVED") clear();
      }
      if ((!data || data.status === "PENDING") && tries < 40) setTimeout(check, tries < 10 ? 3000 : 8000);
    }
    check();
    return () => {
      stop = true;
    };
  }, [id, clear]);

  const s = result.status;
  const view = {
    LOADING: { icon: <Clock className="h-6 w-6" />, tone: "bg-paper-2 text-brand-navy-dark", title: "Confirmando tu pago…", text: "Estamos consultando el resultado con Wompi. No cierres esta página." },
    PENDING: { icon: <Clock className="h-6 w-6" />, tone: "bg-amber-100 text-amber-900", title: "Tu pago está en proceso", text: "Algunos medios (PSE, Nequi) tardan unos minutos. Esta página se actualiza sola y también te llegará un correo." },
    APPROVED: { icon: <Check className="h-6 w-6" />, tone: "bg-brand-teal text-brand-navy-dark", title: "¡Pago aprobado, gracias!", text: "Te enviamos la confirmación por correo y te escribiremos por WhatsApp para coordinar la entrega." },
    DECLINED: { icon: <X className="h-6 w-6" />, tone: "bg-red-100 text-red-800", title: "El pago fue rechazado", text: "No se hizo ningún cobro. Tu carrito sigue guardado: puedes intentar con otro medio de pago." },
    VOIDED: { icon: <X className="h-6 w-6" />, tone: "bg-red-100 text-red-800", title: "El pago fue anulado", text: "No se hizo ningún cobro. Tu carrito sigue guardado." },
    ERROR: { icon: <X className="h-6 w-6" />, tone: "bg-red-100 text-red-800", title: "Hubo un error con el pago", text: "No se completó la transacción. Intenta de nuevo o escríbenos y te ayudamos." },
    NOT_FOUND: { icon: <Clock className="h-6 w-6" />, tone: "bg-paper-2 text-brand-navy-dark", title: "No encontramos el pago", text: "Si pagaste y no ves la confirmación, escríbenos con tu referencia y lo revisamos." },
  }[s];

  const failed = s === "DECLINED" || s === "VOIDED" || s === "ERROR";

  return (
    <div className="wrap pb-28 pt-36 sm:pt-44">
      <div className="mx-auto max-w-2xl text-center" aria-live="polite">
        <span className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${view.tone}`}>{view.icon}</span>
        <h1 className="t-sec mt-8 text-brand-navy-dark">{view.title}</h1>
        <p className="mx-auto mt-5 max-w-md text-[16px] leading-relaxed text-ink-2">{view.text}</p>
        {(result.reference || result.amount) && (
          <p className="mt-6 inline-flex flex-wrap justify-center gap-x-3 rounded-full border border-line px-4 py-1.5 text-[13px] text-ink-2">
            {result.reference && <span>Pedido {result.reference}</span>}
            {result.amount != null && <span>{formatCOP(result.amount)}</span>}
          </p>
        )}
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          {failed ? (
            <Link href="/checkout" className="btn-lux btn-lux-dark">
              Intentar de nuevo <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <Link href="/productos" className="btn-lux btn-lux-dark">
              Seguir explorando el catálogo <ArrowRight className="h-4 w-4" />
            </Link>
          )}
          <a
            href={buildWhatsAppLink(`Hola, tengo una consulta sobre mi pago${result.reference ? ` (pedido ${result.reference})` : ""}.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-lux btn-lux-line"
          >
            Escribir por WhatsApp
          </a>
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
