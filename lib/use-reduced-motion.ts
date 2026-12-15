"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/**
 * "Reducir movimiento" del sistema, sin romper la hidratación:
 * en el servidor y en el primer render del navegador vale false (igual que el HTML enviado),
 * y justo después toma el valor real. El useReducedMotion de framer-motion lee el valor real
 * desde el primer render y hace que el HTML no coincida (error #418 de React).
 */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
