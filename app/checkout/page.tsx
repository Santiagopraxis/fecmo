import type { Metadata } from "next";
import { COMPANY, isLegalReady } from "@/lib/company";
import { getAllProducts } from "@/lib/products";
import { paymentsStatus } from "@/lib/wompi";
import CheckoutClient from "./CheckoutClient";

export const metadata: Metadata = {
  title: "Finalizar pedido",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function CheckoutPage() {
  // Precios vigentes del catálogo: el carrito guardado en el navegador puede tener precios viejos.
  const prices = Object.fromEntries(getAllProducts().map((p) => [p.id, p.price]));
  return (
    <CheckoutClient
      paymentsEnabled={paymentsStatus().enabled}
      legalReady={isLegalReady()}
      deliveryDays={COMPANY.deliveryBusinessDays}
      pricesIncludeVat={COMPANY.pricesIncludeVat}
      prices={prices}
    />
  );
}
