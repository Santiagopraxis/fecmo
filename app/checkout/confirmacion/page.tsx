import type { Metadata } from "next";
import ConfirmacionClient from "./ConfirmacionClient";

export const metadata: Metadata = {
  title: "Estado de tu pago",
  robots: { index: false, follow: false },
};

export default function ConfirmacionPage() {
  return <ConfirmacionClient />;
}
