import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { Category } from "@/lib/types";

export function CategoryCard({
  category,
  image,
  index = 0,
}: {
  category: Category;
  image: string | null;
  index?: number;
}) {
  return (
    <Link href={`/productos/${category.slug}`} className="group flex flex-col">
      <div className="stage aspect-square rounded-md">
        {image ? (
          <Image
            src={image}
            alt={category.name}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="object-contain p-[14%] transition-transform duration-[900ms] ease-out-quint group-hover:scale-[1.05]"
          />
        ) : null}
        <span className="absolute left-3 top-3 font-mono text-[10px] tracking-[0.12em] text-ink-3 sm:left-4 sm:top-4">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-3 border-b border-line pb-3">
        <p className="font-heading text-[17px] font-semibold text-brand-navy sm:text-[19px]">{category.name}</p>
        <span className="flex shrink-0 items-center gap-1 font-mono text-[11px] text-ink-3 transition-colors group-hover:text-ink">
          {String(category.count).padStart(2, "0")}
          <ArrowUpRight className="h-3.5 w-3.5 -translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
        </span>
      </div>
    </Link>
  );
}
