import type { Metadata } from "next";
import { guardLegal, LegalPage } from "@/components/site/LegalPage";
import { COMPANY, isLegalReady } from "@/lib/company";
import { PQR_TYPES, pqrAvailable } from "@/lib/pqr";
import PqrForm from "./PqrForm";

export const metadata: Metadata = {
  title: "Peticiones, quejas y reclamos (PQR)",
  description: "Radica tu petición, queja, reclamo, garantía o solicitud de datos personales y recibe un número de radicado.",
  alternates: { canonical: "/pqr" },
  robots: isLegalReady() ? undefined : { index: false, follow: false },
};

export default async function PqrPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { draft } = await guardLegal(searchParams);
  return (
    <LegalPage title="Peticiones, quejas y reclamos" draft={draft}>
      <p>
        Radica aquí tu solicitud. Recibirás un número de radicado con fecha y hora en tu correo para hacer seguimiento, y te respondemos dentro de los quince (15) días
        hábiles siguientes. También puedes escribirnos por WhatsApp al {COMPANY.phoneDisplay}.
      </p>
      <PqrForm types={[...PQR_TYPES]} enabled={pqrAvailable()} />
    </LegalPage>
  );
}
