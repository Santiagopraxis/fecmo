import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SearchTrigger } from "@/components/search/SearchTrigger";

export default function NotFound() {
  return (
    <div className="wrap pb-28 pt-36 sm:pt-44">
      <p className="eyebrow">Error 404</p>
      <h1 className="display mt-5 text-[clamp(2.75rem,6vw,5rem)]">
        Esta página
        <br />
        <span className="text-ink-3">no existe.</span>
      </h1>
      <p className="mt-6 max-w-md text-[16px] leading-relaxed text-ink-2">
        Puede que el equipo haya cambiado de lugar en el catálogo. Búscalo por nombre o vuelve al inicio.
      </p>
      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
        <SearchTrigger label="Buscar un equipo" />
        <Link href="/" className="btn-lux btn-lux-line shrink-0">
          Volver al inicio <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
