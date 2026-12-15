import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, V, companyLine, guardLegal } from "@/components/site/LegalPage";
import { COMPANY, isLegalReady } from "@/lib/company";

export const metadata: Metadata = {
  title: "Términos y condiciones",
  description: "Condiciones de compra en la tienda en línea de Industrias FECMO.",
  alternates: { canonical: "/terminos" },
  robots: isLegalReady() ? undefined : { index: false, follow: false },
};

export default async function TerminosPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { draft } = await guardLegal(searchParams);
  return (
    <LegalPage title="Términos y condiciones de compra" draft={draft}>
      <h2>1. Quiénes somos</h2>
      <p>
        Esta tienda en línea pertenece a {companyLine()} (en adelante, &quot;FECMO&quot;). Correo: <V value={COMPANY.email} label="correo" />. WhatsApp:{" "}
        {COMPANY.phoneDisplay}. Atendemos {COMPANY.hours}
      </p>

      <h2>2. Productos e información</h2>
      <p>
        Los equipos que fabricamos se hacen en nuestro taller de Armenia, Quindío. Las fotos son de referencia; medidas, materiales y capacidades aparecen en la ficha
        de cada producto. Los acabados pueden tener variaciones menores propias de la fabricación en acero. Los productos de la categoría &quot;Importados&quot; son de
        terceros y los vendemos con la información de su fabricante.
      </p>

      <h2>3. Precios y vigencia de la oferta</h2>
      <p>
        Los precios están en pesos colombianos {COMPANY.pricesIncludeVat === true ? "e incluyen IVA" : COMPANY.pricesIncludeVat === false ? "y no incluyen IVA" : <V value={null} label="¿incluyen IVA?" />}.
        Cada precio es válido mientras esté publicado en la tienda. El valor que pagas es el que ves en el resumen del pedido antes de pagar. Los equipos marcados
        &quot;Precio a cotizar&quot; no se pueden comprar en línea: escríbenos y te enviamos una cotización.
      </p>

      <h2>4. Cómo se hace la compra</h2>
      <ol>
        <li>Agregas los equipos al carrito y completas tus datos de facturación y entrega.</li>
        <li>Aceptas estos términos, la política de tratamiento de datos y la de envíos, garantía y devoluciones.</li>
        <li>Pagas en la plataforma segura de Wompi con tarjeta, PSE, Nequi u otros medios que Wompi tenga habilitados. FECMO no recibe ni guarda los datos de tu tarjeta.</li>
        <li>Cuando Wompi aprueba el pago, te enviamos la confirmación por correo con tu número de pedido.</li>
      </ol>

      <h2>5. Fabricación y entrega</h2>
      <p>
        El tiempo de fabricación y despacho es de hasta <V value={COMPANY.deliveryBusinessDays} label="días hábiles" /> días hábiles contados desde la aprobación del pago,
        y se informa antes de pagar. Si no podemos entregar en ese plazo, o el equipo no está disponible, te avisamos de inmediato; en ese caso puedes terminar la compra
        y te devolvemos la totalidad del dinero, sin descuentos, a más tardar en quince (15) días calendario. Envíos: <V value={COMPANY.shippingPolicy} label="política de envío" />
      </p>

      <h2>6. Derecho de retracto, reversión del pago y garantía</h2>
      <p>
        Las condiciones están en la política de{" "}
        <Link href="/envios-garantia-devoluciones">envíos, garantía y devoluciones</Link>, que hace parte de estos términos.
      </p>

      <h2>7. Peticiones, quejas y reclamos</h2>
      <p>
        Puedes radicar cualquier petición, queja o reclamo en nuestro <Link href="/pqr">formulario de PQR</Link>. Te damos un número de radicado con fecha y hora para hacer
        seguimiento y respondemos dentro de los quince (15) días hábiles siguientes.
      </p>

      <h2>8. Ley aplicable</h2>
      <p>
        Estos términos se rigen por las leyes de Colombia, en especial la Ley 1480 de 2011 (Estatuto del Consumidor) y sus modificaciones. Si no logramos resolver una
        diferencia contigo, puedes acudir a la Superintendencia de Industria y Comercio.
      </p>
    </LegalPage>
  );
}
