import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, V, guardLegal } from "@/components/site/LegalPage";
import { COMPANY, isLegalReady } from "@/lib/company";

export const metadata: Metadata = {
  title: "Envíos, garantía y devoluciones",
  description: "Tiempos de entrega, garantía de los equipos FECMO, derecho de retracto y reversión del pago.",
  alternates: { canonical: "/envios-garantia-devoluciones" },
  robots: isLegalReady() ? undefined : { index: false, follow: false },
};

export default async function EnviosPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { draft } = await guardLegal(searchParams);
  const exclusions = COMPANY.warrantyExclusions;
  return (
    <LegalPage title="Envíos, garantía y devoluciones" draft={draft}>
      <h2>Envíos</h2>
      <p>
        Despachamos a toda Colombia desde Armenia, Quindío. Tiempo de fabricación y despacho: hasta <V value={COMPANY.deliveryBusinessDays} label="días hábiles" /> días
        hábiles desde la aprobación del pago. <V value={COMPANY.shippingPolicy} label="quién paga el envío y cómo se calcula" />
      </p>
      <p>Al recibir, revisa el equipo frente al transportador. Si llega golpeado o incompleto, déjalo anotado en la guía y escríbenos el mismo día con fotos.</p>

      <h2>Garantía</h2>
      <p>
        Los equipos fabricados por FECMO tienen garantía de <V value={COMPANY.warrantyMonths} label="meses" /> meses contados desde la entrega, por defectos de fabricación
        y materiales. La garantía cubre la reparación sin costo y, si el defecto se repite o no se puede reparar, el cambio del equipo o la devolución del dinero, según la
        ley. Los equipos importados tienen la garantía que indique su fabricante, y FECMO te acompaña para hacerla efectiva.
      </p>
      <h3>La garantía no cubre</h3>
      {exclusions && exclusions.length ? (
        <ul>
          {exclusions.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      ) : (
        <p>
          <V value={null} label="exclusiones de garantía (ej. uso indebido, instalación de gas por terceros no certificados, desgaste normal)" />
        </p>
      )}
      <p>
        Para usarla, radica una solicitud en el <Link href="/pqr">formulario de PQR</Link> con tu número de pedido, una descripción y fotos o video del problema.
      </p>

      <h2>Derecho de retracto</h2>
      <p>
        En compras por internet puedes retractarte dentro de los cinco (5) días hábiles siguientes a la entrega del equipo. Debes avisarnos en ese plazo por el formulario
        de PQR y devolver el equipo en el mismo estado en que lo recibiste; los costos de transporte de la devolución corren por tu cuenta. Te devolvemos el dinero, sin
        descuentos, a más tardar en quince (15) días calendario.
      </p>
      <p>
        Como lo dispone el artículo 47 de la Ley 1480 de 2011, el retracto no aplica a bienes confeccionados conforme a las especificaciones del comprador o claramente
        personalizados (por ejemplo, un equipo con medidas, capacidad o accesorios hechos a tu solicitud). Te lo indicaremos antes de cobrar cuando sea el caso.
      </p>

      <h2>Reversión del pago</h2>
      <p>
        Si pagaste con tarjeta, PSE u otro medio electrónico y fuiste víctima de fraude, la operación no fue solicitada, el equipo no te llegó, o llegó defectuoso o distinto a
        lo que pediste, puedes pedir la reversión del pago. Debes presentar la queja ante FECMO por el <Link href="/pqr">formulario de PQR</Link> y avisar al banco o entidad
        emisora de tu medio de pago, en ambos casos dentro de los cinco (5) días hábiles siguientes a la fecha en que conociste la situación (Ley 1480 de 2011, art. 51, y
        Decreto 1074 de 2015).
      </p>
    </LegalPage>
  );
}
