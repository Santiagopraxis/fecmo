"use client";

import { usePathname } from "next/navigation";
import { FullBleed } from "@/components/site/FullBleed";
import { buildWhatsAppLink } from "@/lib/whatsapp";

/** Cierre a pantalla completa antes del footer. No aparece donde ya hay un cierre propio o donde distraería (pago). */
const HIDDEN_ON = ["/contacto", "/carrito", "/checkout", "/nosotros"];

export function FooterCta() {
  const pathname = usePathname();
  if (pathname === "/" || HIDDEN_ON.some((p) => pathname.startsWith(p))) return null;

  return (
    <FullBleed
      image="/editorial/hero.jpg"
      position="70% 60%"
      label="Asesoría directa"
      title={["¿Qué quieres", "producir?"]}
      text="Cuéntanos tu proyecto y te recomendamos el equipo ideal. Te respondemos por WhatsApp."
      cta={{ href: buildWhatsAppLink("Hola, quiero asesoría para un proyecto con Industrias FECMO."), label: "Hablar con un asesor", external: true }}
      height="h-[80svh] min-h-[520px]"
      shade={0.5}
    />
  );
}
