"use client";

import { MotionConfig } from "framer-motion";

/** Respeta "Reducir movimiento" del sistema: framer quita desplazamientos y escalas, conserva fundidos. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
