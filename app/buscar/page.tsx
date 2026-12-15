import type { Metadata } from "next";
import { Suspense } from "react";
import BuscarClient from "./BuscarClient";

export const metadata: Metadata = {
  title: "Buscar",
  description: "Busca maquinaria industrial en el catálogo de Industrias FECMO.",
  robots: { index: false, follow: true },
};

export default function BuscarPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <BuscarClient />
    </Suspense>
  );
}
