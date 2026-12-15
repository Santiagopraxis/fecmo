"use client";

import Link from "next/link";
import { useState } from "react";
import { Loader2 } from "lucide-react";

const EMPTY = { type: "", name: "", email: "", phone: "", order: "", message: "", website: "" };

export default function PqrForm({ types, enabled }: { types: string[]; enabled: boolean }) {
  const [f, setF] = useState(EMPTY);
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ radicado: string; fecha: string } | null>(null);

  if (done) {
    return (
      <div className="mt-8 rounded-2xl bg-paper-2 p-6" role="status">
        <p className="font-heading text-[20px] font-semibold text-brand-navy-dark">Solicitud radicada</p>
        <p className="mt-2">
          Número de radicado: <b className="text-brand-navy-dark">{done.radicado}</b>
          <br />
          Fecha y hora: {done.fecha}
        </p>
        <p className="mt-2">Te enviamos una copia a tu correo. Guárdala para hacer seguimiento.</p>
      </div>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch("/api/pqr", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, accepted }) }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : {};
    setLoading(false);
    if (!res || !res.ok || !data.radicado) return setError(data.error ?? "No pudimos radicar la solicitud. Intenta de nuevo.");
    setDone(data);
  }

  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF((p) => ({ ...p, [k]: e.target.value }));

  return (
    <form onSubmit={submit} className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
      <label className="flex flex-col gap-2 sm:col-span-2">
        <span className="text-[14px] font-medium text-brand-navy-dark">Tipo de solicitud</span>
        <select className="field" value={f.type} onChange={set("type")} required>
          <option value="">Elige una opción</option>
          {types.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-2">
        <span className="text-[14px] font-medium text-brand-navy-dark">Nombre completo</span>
        <input className="field" value={f.name} onChange={set("name")} autoComplete="name" required />
      </label>
      <label className="flex flex-col gap-2">
        <span className="text-[14px] font-medium text-brand-navy-dark">Correo electrónico</span>
        <input className="field" type="email" value={f.email} onChange={set("email")} autoComplete="email" required />
      </label>
      <label className="flex flex-col gap-2">
        <span className="text-[14px] font-medium text-brand-navy-dark">Celular (opcional)</span>
        <input className="field" type="tel" value={f.phone} onChange={set("phone")} autoComplete="tel" />
      </label>
      <label className="flex flex-col gap-2">
        <span className="text-[14px] font-medium text-brand-navy-dark">Número de pedido (si aplica)</span>
        <input className="field" value={f.order} onChange={set("order")} placeholder="FECMO-…" />
      </label>
      <label className="flex flex-col gap-2 sm:col-span-2">
        <span className="text-[14px] font-medium text-brand-navy-dark">Cuéntanos qué pasó</span>
        <textarea className="field min-h-[160px]" value={f.message} onChange={set("message")} required />
      </label>
      <input type="text" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" value={f.website} onChange={set("website")} />
      <label className="flex items-start gap-3 text-[13.5px] leading-relaxed text-ink-2 sm:col-span-2">
        <input type="checkbox" className="mt-1 h-4 w-4 accent-[#0A4670]" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} />
        <span>
          Autorizo el tratamiento de mis datos para atender esta solicitud, según la <Link href="/privacidad">política de tratamiento de datos</Link>.
        </span>
      </label>
      {error && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-[13.5px] text-red-800 sm:col-span-2">
          {error}
        </p>
      )}
      <div className="sm:col-span-2">
        <button type="submit" className="btn-lux btn-lux-dark" disabled={!enabled || loading || !accepted}>
          {loading && <Loader2 className="h-4 w-4 animate-spin" />} Radicar solicitud
        </button>
        {!enabled && <p className="mt-3 text-[13px] text-ink-3">El formulario se activa cuando se configure el correo de FECMO.</p>}
      </div>
    </form>
  );
}
