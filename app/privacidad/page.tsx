import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, V, companyLine, guardLegal } from "@/components/site/LegalPage";
import { COMPANY, isLegalReady } from "@/lib/company";

export const metadata: Metadata = {
  title: "Política de tratamiento de datos personales",
  description: "Cómo Industrias FECMO recolecta, usa y protege tus datos personales (Ley 1581 de 2012).",
  alternates: { canonical: "/privacidad" },
  robots: isLegalReady() ? undefined : { index: false, follow: false },
};

export default async function PrivacidadPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { draft } = await guardLegal(searchParams);
  return (
    <LegalPage title="Política de tratamiento de datos personales" draft={draft}>
      <h2>1. Responsable</h2>
      <p>
        {companyLine()}. Correo para temas de datos personales: <V value={COMPANY.email} label="correo" />. Teléfono: {COMPANY.phoneDisplay}.
      </p>

      <h2>2. Qué datos recolectamos</h2>
      <ul>
        <li>Al comprar: nombre o razón social, tipo y número de documento, correo, celular, dirección, ciudad y departamento, y los equipos que pides.</li>
        <li>Al escribirnos (contacto, WhatsApp o PQR): los datos que nos compartas y el contenido de tu mensaje.</li>
        <li>Al navegar: datos técnicos anónimos de uso del sitio para medir y mejorar su funcionamiento.</li>
      </ul>
      <p>No recibimos ni guardamos datos de tarjetas: el pago se hace directamente en la plataforma de Wompi.</p>

      <h2>3. Para qué los usamos</h2>
      <ul>
        <li>Procesar y entregar tus pedidos, emitir la factura y atender garantías.</li>
        <li>Responder cotizaciones, peticiones, quejas y reclamos.</li>
        <li>Enviarte información sobre el estado de tu pedido por correo o WhatsApp.</li>
        <li>Enviarte información comercial, solo si nos lo autorizas expresamente.</li>
        <li>Cumplir obligaciones legales, contables y tributarias.</li>
      </ul>

      <h2>4. Con quién los compartimos</h2>
      <p>
        Solo con terceros que nos ayudan a prestar el servicio y que actúan como encargados: la pasarela de pagos (Wompi), la empresa transportadora, y los proveedores de
        alojamiento del sitio, base de datos y correo electrónico. Algunos de estos proveedores tienen servidores fuera de Colombia, por lo que tus datos pueden
        transmitirse internacionalmente con las medidas de seguridad que exige la ley. No vendemos tus datos.
      </p>

      <h2>5. Tus derechos</h2>
      <p>Como titular, de acuerdo con la Ley 1581 de 2012, puedes:</p>
      <ul>
        <li>Conocer, actualizar y rectificar tus datos.</li>
        <li>Pedir prueba de la autorización que nos diste.</li>
        <li>Ser informado sobre el uso que les damos.</li>
        <li>Revocar la autorización o pedir que los eliminemos, cuando no exista un deber legal o contractual de conservarlos.</li>
        <li>Acceder gratis a tus datos.</li>
        <li>Presentar quejas ante la Superintendencia de Industria y Comercio, después de haber hecho el trámite con nosotros.</li>
      </ul>

      <h2>6. Cómo ejercerlos</h2>
      <p>
        Escríbenos a <V value={COMPANY.email} label="correo" /> o usa el <Link href="/pqr">formulario de PQR</Link> eligiendo &quot;Datos personales&quot;. Las consultas se
        responden en máximo diez (10) días hábiles y los reclamos en máximo quince (15) días hábiles, prorrogables en los casos que la ley permite, y te avisaremos si
        necesitamos más tiempo.
      </p>

      <h2>7. Seguridad y conservación</h2>
      <p>
        Usamos conexiones cifradas (HTTPS), acceso restringido a la información y proveedores con estándares de seguridad reconocidos. Conservamos los datos mientras sean
        necesarios para las finalidades anteriores y por los plazos que exigen las normas contables y tributarias.
      </p>

      <h2>8. Cambios a esta política</h2>
      <p>Si cambiamos esta política lo publicaremos en esta página con la nueva fecha de vigencia.</p>
    </LegalPage>
  );
}
