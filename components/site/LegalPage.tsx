import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/site/PageIntro";
import { COMPANY, isLegalReady, missingCompanyFields } from "@/lib/company";

/** Valor de la empresa, o un marcador visible si falta (solo se ve en modo borrador). */
export function V({ value, label }: { value: string | number | null | undefined; label: string }) {
  if (value == null || value === "") return <mark className="rounded bg-amber-200 px-1 text-amber-950">[{label}]</mark>;
  return <>{value}</>;
}

export function companyLine() {
  return (
    <>
      <V value={COMPANY.legalName} label="Razón social" />, NIT <V value={COMPANY.nit} label="NIT" />, con domicilio en {COMPANY.address}, {COMPANY.city}, {COMPANY.region}, Colombia
    </>
  );
}

/** Las políticas solo se muestran publicadas cuando están completas; antes, únicamente como borrador con ?borrador=1. */
export async function guardLegal(searchParams: Promise<Record<string, string | string[] | undefined>>) {
  const sp = await searchParams;
  const draft = !isLegalReady();
  if (draft && sp.borrador !== "1") notFound();
  return { draft };
}

export function LegalPage({ title, draft, children }: { title: string; draft: boolean; children: React.ReactNode }) {
  return (
    <div className="wrap pb-28 pt-32 sm:pt-36">
      <Breadcrumbs items={[{ label: "Inicio", href: "/" }, { label: title }]} />
      {draft && (
        <div className="mt-8 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-[14px] leading-relaxed text-amber-950">
          <b>Borrador para revisión.</b> Esta página no está publicada ni enlazada. Faltan: {missingCompanyFields().join(", ")}. Los datos marcados en
          amarillo los debe confirmar FECMO. Recomendamos que un abogado revise el texto antes de publicarlo.
        </div>
      )}
      <h1 className="t-sec mt-10 max-w-3xl text-brand-navy-dark">{title}</h1>
      <p className="mt-4 text-[14px] text-ink-3">
        Vigente desde: <V value={COMPANY.policiesDate} label="fecha de vigencia" />
      </p>
      <article className="legal mt-10 max-w-3xl">{children}</article>
    </div>
  );
}
