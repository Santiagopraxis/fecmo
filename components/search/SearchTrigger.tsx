"use client";

import { Search } from "lucide-react";
import { useSearchStore } from "@/lib/search-store";

export function SearchTrigger({ label = "Buscar en el catálogo" }: { label?: string }) {
  const openSearch = useSearchStore((s) => s.openSearch);
  return (
    <button
      onClick={() => openSearch()}
      className="flex h-12 w-full min-w-[300px] max-w-md items-center gap-3 rounded-full border border-line bg-white px-5 text-left text-[15px] text-ink-3 transition-colors hover:border-brand-navy-dark"
    >
      <Search className="h-4 w-4 text-brand-navy-dark" strokeWidth={1.8} />
      {label}
    </button>
  );
}
