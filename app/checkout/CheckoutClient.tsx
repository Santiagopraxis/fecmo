"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Loader2, Lock } from "lucide-react";
import { useCartStore } from "@/lib/cart-store";
import { formatCOP } from "@/lib/products";
import { prettyTitle } from "@/lib/format";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { useMounted } from "@/lib/use-mounted";
import { Breadcrumbs } from "@/components/site/PageIntro";

type FormState = {
  name: string;
  document: string;
  phone: string;
  address: string;
  city: string;
};

const EMPTY_FORM: FormState = { name: "", document: "", phone: "", address: "", city: "" };

const FIELDS: { key: keyof FormState; label: string; autoComplete: string; wide?: boolean; inputMode?: "numeric" | "tel" }[] = [
  { key: "name", label: "Nombre completo", autoComplete: "name", wide: true },
  { key: "document", label: "Cédula o NIT", autoComplete: "off", inputMode: "numeric" },
  { key: "phone", label: "Teléfono", autoComplete: "tel", inputMode: "tel" },
  { key: "address", label: "Dirección", autoComplete: "street-address", wide: true },
  { key: "city", label: "Ciudad", autoComplete: "address-level2", wide: true },
];

export default function CheckoutClient() {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const totalPrice = useCartStore((s) => s.totalPrice());
  const mounted = useMounted();
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [wompiUnavailable, setWompiUnavailable] = useState(false);

  useEffect(() => {
    if (mounted && items.length === 0) router.replace("/carrito");
  }, [mounted, items.length, router]);

  if (!mounted || items.length === 0) return <div className="min-h-[60vh]" />;

  const formValid = Object.values(form).every((v) => v.trim().length > 1);

  const whatsappSummary = () => {
    const lines = items.map((i) => `- ${i.title} x${i.quantity}`).join("\n");
    return `Hola, quiero confirmar este pedido:\n${lines}\n\nTotal: ${formatCOP(totalPrice)}\n\nNombre: ${form.name}\nDirección: ${form.address}, ${form.city}\nTeléfono: ${form.phone}`;
  };

  async function handlePay() {
    setLoading(true);
    setWompiUnavailable(false);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ totalPrice }),
      });
      if (res.status === 503) {
        setWompiUnavailable(true);
        return;
      }
      const data = await res.json();
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="wrap pb-28 pt-32 sm:pt-36">
      <Breadcrumbs items={[{ label: "Inicio", href: "/" }, { label: "Carrito", href: "/carrito" }, { label: "Pago" }]} />
      <h1 className="display mt-10 text-[clamp(2.5rem,5vw,4rem)] sm:mt-14">Finalizar pedido</h1>

      <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12">
        <section className="lg:col-span-7">
          <div className="flex items-baseline justify-between border-b border-ink pb-3">
            <h2 className="text-[19px] font-medium tracking-[-0.02em] text-ink">Datos de envío</h2>
            <span className="font-heading text-[11.5px] font-semibold uppercase tracking-[0.12em] text-ink-3">01</span>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {FIELDS.map((f) => (
              <label key={f.key} className={`flex flex-col gap-2 ${f.wide ? "sm:col-span-2" : ""}`}>
                <span className="text-[14px] font-medium text-brand-navy-dark">{f.label}</span>
                <input
                  className="field"
                  value={form[f.key]}
                  autoComplete={f.autoComplete}
                  inputMode={f.inputMode}
                  onChange={(e) => setForm((prev) => ({ ...prev, [f.key]: e.target.value }))}
                />
              </label>
            ))}
          </div>
        </section>

        <aside className="lg:col-span-5">
          <div className="rounded-md bg-paper-3 p-6 ring-1 ring-line sm:p-8 lg:sticky lg:top-28">
            <div className="flex items-baseline justify-between">
              <p className="eyebrow">Tu pedido</p>
              <span className="font-heading text-[11.5px] font-semibold uppercase tracking-[0.12em] text-ink-3">02</span>
            </div>
            <ul className="mt-5 divide-y divide-line border-y border-line">
              {items.map((item) => (
                <li key={item.productId} className="flex items-center gap-4 py-4">
                  <span className="stage relative h-14 w-14 shrink-0 rounded-md">
                    {item.image && <Image src={item.image} alt="" fill sizes="56px" className="object-contain p-1.5" />}
                  </span>
                  <span className="flex-1 text-[14px] leading-snug text-ink">
                    {prettyTitle(item.title)}
                    <span className="block font-mono text-[11.5px] text-ink-3">× {item.quantity}</span>
                  </span>
                  <span className="font-mono text-[13px] text-ink">{formatCOP((item.price ?? 0) * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex items-baseline justify-between">
              <span className="text-[15px] text-ink">Total</span>
              <span className="text-[30px] font-bold tracking-[-0.035em] text-ink">{formatCOP(totalPrice)}</span>
            </div>

            {!wompiUnavailable ? (
              <>
                <button disabled={!formValid || loading} onClick={handlePay} className="btn-lux btn-lux-dark mt-6 w-full">
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-3.5 w-3.5" strokeWidth={1.8} />}
                  Pagar con Wompi
                </button>
                {!formValid && <p className="mt-3 text-center text-[12.5px] text-ink-3">Completa tus datos de envío para continuar.</p>}
              </>
            ) : (
              <div className="mt-6 rounded-md bg-paper-2 p-5">
                <p className="text-[14px] leading-relaxed text-ink">
                  Los pagos en línea se están activando. Mientras tanto, confirma tu pedido por WhatsApp y te ayudamos a completar la
                  compra.
                </p>
                <a
                  href={buildWhatsAppLink(whatsappSummary())}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn mt-4 w-full bg-[#25D366] text-white hover:bg-[#128C4A]"
                >
                  Confirmar pedido por WhatsApp <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            )}

            <p className="mt-5 text-center text-[12.5px] text-ink-3">
              ¿Prefieres cotizar antes de pagar?{" "}
              <Link href="/contacto" className="link-u text-ink">
                Contáctanos
              </Link>
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
