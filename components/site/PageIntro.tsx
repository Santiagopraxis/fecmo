import Link from "next/link";
import Image from "next/image";

export type Crumb = { label: string; href?: string };

export function Breadcrumbs({ items, light = false }: { items: Crumb[]; light?: boolean }) {
  return (
    <nav aria-label="Ruta" className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] ${light ? "text-white/70" : "text-ink-3"}`}>
      {items.map((c, i) => (
        <span key={`${c.label}-${i}`} className="flex items-center gap-2">
          {i > 0 && <span aria-hidden="true">/</span>}
          {c.href ? (
            <Link href={c.href} className={`transition-colors ${light ? "hover:text-white" : "hover:text-brand-navy-dark"}`}>
              {c.label}
            </Link>
          ) : (
            <span className={light ? "text-white" : "text-ink-2"} aria-current="page">
              {c.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}

/** Encabezado de página. Con `image` se vuelve un banner a todo lo ancho, como las colecciones de tiendas premium. */
export function PageIntro({
  crumbs,
  eyebrow,
  title,
  lead,
  aside,
  image,
}: {
  crumbs?: Crumb[];
  eyebrow?: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  aside?: React.ReactNode;
  image?: string;
}) {
  if (image) {
    return (
      <header className="relative isolate flex min-h-[360px] items-end overflow-hidden text-white sm:min-h-[420px]">
        <Image src={image} alt="" fill priority sizes="(orientation: portrait) 220vw, 100vw" className="-z-20 object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-navy-dark/85 via-brand-navy-dark/40 to-brand-navy-dark/10" />
        <div className="wrap w-full pb-10 pt-16 sm:pb-14">
          {crumbs && <Breadcrumbs items={crumbs} light />}
          {eyebrow && <p className="mt-6 text-[13px] font-medium uppercase tracking-[0.14em] text-white/75">{eyebrow}</p>}
          <h1 className="mt-3 font-heading text-[clamp(2.5rem,5.5vw,4.5rem)] font-semibold leading-[1] tracking-[-0.02em] text-white">{title}</h1>
          {lead && <div className="mt-4 max-w-xl text-[16.5px] leading-relaxed text-white/85">{lead}</div>}
        </div>
      </header>
    );
  }

  return (
    <header className="wrap pb-10 pt-32 sm:pb-12 sm:pt-36">
      {crumbs && <Breadcrumbs items={crumbs} />}
      <div className="mt-8 flex flex-col gap-6 sm:mt-10 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          {eyebrow && <p className="text-[13px] font-medium uppercase tracking-[0.14em] text-ink-2">{eyebrow}</p>}
          <h1 className="mt-3 font-heading text-[clamp(2.5rem,5vw,4rem)] font-semibold leading-[1] tracking-[-0.02em] text-brand-navy-dark">{title}</h1>
          {lead && <div className="mt-4 max-w-xl text-[16.5px] leading-relaxed text-ink-2">{lead}</div>}
        </div>
        {aside && <div className="shrink-0">{aside}</div>}
      </div>
    </header>
  );
}
