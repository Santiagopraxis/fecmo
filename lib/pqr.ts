import { isLegalReady } from "@/lib/company";
import { isEmailConfigured } from "@/lib/email";
import { isStoreConfigured } from "@/lib/store";

export const PQR_TYPES = ["Petición", "Queja", "Reclamo", "Garantía", "Retracto", "Reversión del pago", "Datos personales", "Sugerencia"] as const;

/** El formulario solo recibe solicitudes si hay dónde guardarlas (base de datos o correo) y las políticas están publicadas. */
export function pqrAvailable(): boolean {
  return isLegalReady() && (isStoreConfigured() || isEmailConfigured());
}
