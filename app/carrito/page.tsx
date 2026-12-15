import type { Metadata } from "next";
import CarritoClient from "./CarritoClient";
import { ProductTile, TileGrid } from "@/components/products/ProductTile";
import { getShowcaseProducts } from "@/lib/products";

export const metadata: Metadata = {
  title: "Carrito de compras",
  robots: { index: false, follow: true },
};

const SUGGESTED = ["hornos-panaderos", "hornos-tipo-tunel", "hornos-para-pollos", "freidoras"];

export default function CarritoPage() {
  return (
    <>
      <CarritoClient />
      <section className="pt-8">
        <div className="wrap mb-10">
          <p className="lbl text-ink-3">Selección</p>
          <h2 className="t-sec mt-3 text-brand-navy-dark">Los más pedidos</h2>
        </div>
        <TileGrid>
          {getShowcaseProducts(SUGGESTED, 4).map((p) => (
            <ProductTile key={p.id} product={p} tall />
          ))}
        </TileGrid>
      </section>
    </>
  );
}
