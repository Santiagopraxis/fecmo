"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Loader2, Lock, Truck } from "lucide-react";
import { useCartStore } from "@/lib/cart-store";
import { formatCOP } from "@/lib/products";
import { prettyTitle } from "@/lib/format";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { useMounted } from "@/lib/use-mounted";
import { Breadcrumbs } from "@/components/site/PageIntro";

type FormState = {
  fullName: string;
  email: string;
  phone: string;
  legalIdType: string;
  legalId: string;
  address: string;
  city: string;
  region: string;
};

const EMPTY_FORM: FormState = { fullName: "", email: "", phone: "", legalIdType: "CC", legalId: "", address: "", city: "", region: "" };

type Field = {
  key: keyof FormState;
  label: string;
  autoComplete: string;
  wide?: boolean;
  type?: string;
  inputMode?: "numeric" | "tel" | "email";
};

const FIELDS: Field[] = [
  { key: "fullName", label: "Nombre completo o razón social", autoComplete: "name", wide: true },
  { key: "email", label: "Correo electrónico", autoComplete: "email", type: "email", inputMode: "email" },
  { key: "phone", label: "Celular / WhatsApp", autoComplete: "tel", type: "tel", inputMode: "tel" },
  { key: "legalId", label: "Número de documento", autoComplete: "off", inputMode: "numeric" },
  { key: "address", label: "Dirección de entrega", autoComplete: "street-address", wide: true },
  { key: "city", label: "Ciudad", autoComplete: "address-level2" },
  { key: "region", label: "Departamento", autoComplete: "address-level1" },
];

export default function CheckoutClient({
  paymentsEnabled,
  legalReady,
  deliveryDays,
  pricesIncludeVat,
  prices,
}: {
  paymentsEnabled: boolean;
  legalReady: boolean;
  deliveryDays: number | null;
  pricesIncludeVat: boolean | null;
  prices: Record<string, number | null>;
}) {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const mounted = useMounted();
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (mounted && items.length === 0) router.replace("/carrito");
  }, [mounted, items.length, router]);

  // Siempre con el precio vigente del catálogo, no con el guardado en el carrito.
  const lines = useMemo(
    () => items.map((i) => ({ ...i, current: prices[i.productId] ?? null })).filter((i) => i.current != null),
    [items, prices],
  );
  const unavailable = items.filter((i) => prices[i.productId] == null);
  const vatNote = pricesIncludeVat === true ? " (IVA incluido)" : pricesIncludeVat === false ? " (+ IVA)" : "";
  const total = lines.reduce((s, l) => s + (l.current ?? 0) * l.quantity, 0);

  if (!mounted || items.length === 0) return <div className="min-h-[60vh]" />;

  const formValid =
    form.fullName.trim().length > 2 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim()) &&
    form.phone.replace(/\D/g, "").length >= 7 &&
    form.legalId.trim().length >= 5 &&
    form.address.trim().length >= 5 &&
    form.city.trim().length >= 2 &&
    form.region.trim().length >= 2;

  const whatsappSummary = () => {
    const list = lines.map((i) => `- ${prettyTitle(i.title)} x${i.quantity} (${formatCOP((i.current ?? 0) * i.quantity)})`).join("\n");
    const who = form.fullName ? `\n\nNombre: ${form.fullName}\nDocumento: ${form.legalIdType} ${form.legalId}\nDirección: ${form.address}, ${form.city}, ${form.region}\nTeléfono: ${form.phone}\nCorreo: ${form.email}` : "";
    return `Hola, quiero hacer este pedido:\n${list}\n\nTotal: ${formatCOP(total)}${who}`;
  };

  async function handlePay() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: lines.map((l) => ({ productId: l.productId, quantity: l.quantity })),
          customer: form,
          acceptedTerms: accepted,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.checkoutUrl) {
        setError(data.error ?? "No pudimos iniciar el pago. Intenta de nuevo o escríbenos por WhatsApp.");
        return;
      }
      window.location.href = data.checkoutUrl;
    } catch {
      setError("Sin conexión. Revisa tu internet e intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="wrap pb-28 pt-32 sm:pt-36">
      <Breadcrumbs items={[{ label: "Inicio", href: "/" }, { label: "Carrito", href: "/carrito" }, { label: "Finalizar pedido" }]} />
      <h1 className="t-sec mt-10 text-brand-navy-dark sm:mt-14">Finalizar pedido</h1>

      <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12">
        <section className="lg:col-span-7">
          <div className="flex items-baseline justify-between border-b border-brand-navy-dark/80 pb-3">
            <h2 className="font-heading text-[20px] font-semibold text-brand-navy-dark">Datos de facturación y entrega</h2>
            <span className="lbl text-ink-3">01</span>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {FIELDS.map((f) =>
              f.key === "legalId" ? (
                <div key="doc" className="flex flex-col gap-2">
                  <span className="text-[14px] font-medium text-brand-navy-dark">Documento</span>
                  <div className="flex gap-2">
                    <select
                      aria-label="Tipo de documento"
                      className="field w-[92px] shrink-0"
                      value={form.legalIdType}
                      onChange={(e) => setForm((p) => ({ ...p, legalIdType: e.target.value }))}
                    >
                      <option value="CC">CC</option>
                      <option value="NIT">NIT</option>
                      <option value="CE">CE</option>
                      <option value="PP">Pasaporte</option>
                    </select>
                    <input
                      aria-label="Número de documento"
                      className="field min-w-0 flex-1"
                      value={form.legalId}
                      inputMode="numeric"
                      autoComplete="off"
                      onChange={(e) => setForm((p) => ({ ...p, legalId: e.target.value }))}
                    />
                  </div>
                </div>
              ) : (
                <label key={f.key} className={`flex flex-col gap-2 ${f.wide ? "sm:col-span-2" : ""}`}>
                  <span className="text-[14px] font-medium text-brand-navy-dark">{f.label}</span>
                  <input
                    className="field"
                    type={f.type ?? "text"}
                    value={form[f.key]}
                    autoComplete={f.autoComplete}
                    inputMode={f.inputMode}
                    onChange={(e) => setForm((p) => ({ ...p, [f.key]: e.target.value }))}
                  />
                </label>
              ),
            )}
          </div>

          <div className="mt-8 flex gap-3 rounded-2xl bg-paper-2 p-5 text-[14px] leading-relaxed text-ink-2">
            <Truck className="mt-0.5 h-5 w-5 shrink-0 text-brand-navy-dark" strokeWidth={1.6} />
            <p>
              {deliveryDays ? (
                <>
                  Fabricamos tu equipo en nuestro taller de Armenia. Tiempo de fabricación y despacho: <b className="text-brand-navy-dark">hasta {deliveryDays} días hábiles</b> desde la confirmación del pago.
                </>
              ) : (
                <>Fabricamos tu equipo en nuestro taller de Armenia y te confirmamos la fecha de entrega antes de cobrar.</>
              )}{" "}
              Envíos a toda Colombia.
            </p>
          </div>
        </section>

        <aside className="lg:col-span-5">
          <div className="rounded-3xl border border-line bg-white p-6 sm:p-8 lg:sticky lg:top-28">
            <div className="flex items-baseline justify-between">
              <p className="lbl text-ink-3">Tu pedido</p>
              <span className="lbl text-ink-3">02</span>
            </div>
            <ul className="mt-5 divide-y divide-line border-y border-line">
              {lines.map((item) => (
                <li key={item.productId} className="flex items-center gap-4 py-4">
                  <span className="relative h-14 w-14 shrink-0 rounded-xl border border-line bg-white">
                    {item.image && <Image src={item.image} alt="" fill sizes="56px" className="object-contain p-1.5" />}
                  </span>
                  <span className="flex-1 text-[14px] leading-snug text-brand-navy-dark">
                    {prettyTitle(item.title)}
                    <span className="block text-[12.5px] text-ink-3">× {item.quantity}</span>
                  </span>
                  <span className="text-[14px] tabular-nums text-brand-navy-dark">{formatCOP((item.current ?? 0) * item.quantity)}</span>
                </li>
              ))}
            </ul>
            {unavailable.length > 0 && (
              <p className="mt-4 rounded-xl bg-amber-50 p-3 text-[13px] text-amber-900">
                {unavailable.map((u) => prettyTitle(u.title)).join(", ")} ahora se vende por cotización y no se incluye en este pago.
              </p>
            )}
            <div className="mt-5 flex items-baseline justify-between">
              <span className="text-[15px] text-ink-2">Total{vatNote}</span>
              <span className="font-heading text-[30px] font-semibold tracking-[-0.03em] text-brand-navy-dark tabular-nums">{formatCOP(total)}</span>
            </div>

            {paymentsEnabled ? (
              <>
                <label className="mt-6 flex cursor-pointer items-start gap-3 text-[13.5px] leading-relaxed text-ink-2">
                  <input type="checkbox" className="mt-1 h-4 w-4 accent-[#0A4670]" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} />
                  <span>
                    Acepto los{" "}
                    <Link href="/terminos" target="_blank" className="underline underline-offset-2 hover:text-brand-navy-dark">
                      términos y condiciones
                    </Link>
                    , la{" "}
                    <Link href="/privacidad" target="_blank" className="underline underline-offset-2 hover:text-brand-navy-dark">
                      política de tratamiento de datos
                    </Link>{" "}
                    y la política de{" "}
                    <Link href="/envios-garantia-devoluciones" target="_blank" className="underline underline-offset-2 hover:text-brand-navy-dark">
                      envíos, garantía y devoluciones
                    </Link>
                    .
                  </span>
                </label>
                <button disabled={!formValid || !accepted || loading || lines.length === 0} onClick={handlePay} className="btn-lux btn-lux-dark mt-6 w-full">
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-3.5 w-3.5" strokeWidth={1.8} />}
                  Pagar {formatCOP(total)} con Wompi
                </button>
                {error && (
                  <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-[13.5px] text-red-800">
                    {error}
                  </p>
                )}
                {!formValid && <p className="mt-3 text-center text-[12.5px] text-ink-3">Completa tus datos para continuar.</p>}
                {formValid && !accepted && <p className="mt-3 text-center text-[12.5px] text-ink-3">Acepta los términos para continuar.</p>}
                <p className="mt-4 text-center text-[12px] text-ink-3">Tarjeta, PSE, Nequi o Bancolombia, en la página segura de Wompi.</p>
              </>
            ) : (
              <div className="mt-6 rounded-2xl bg-paper-2 p-5">
                <p className="text-[14px] leading-relaxed text-ink-2">
                  Estamos activando el pago en línea. Por ahora confirma tu pedido por WhatsApp y te enviamos el link de pago.
                </p>
                <a href={buildWhatsAppLink(whatsappSummary())} target="_blank" rel="noopener noreferrer" className="btn-lux btn-lux-dark mt-4 w-full">
                  Confirmar pedido por WhatsApp <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            )}

            <p className="mt-5 text-center text-[12.5px] text-ink-3">
              ¿Prefieres cotizar antes de pagar?{" "}
              <Link href="/contacto" className="underline underline-offset-2 hover:text-brand-navy-dark">
                Contáctanos
              </Link>
            </p>
            {!legalReady && paymentsEnabled && <span className="sr-only">Políticas pendientes</span>}
          </div>
        </aside>
      </div>
    </div>
  );
}
