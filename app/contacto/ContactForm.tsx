"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { buildWhatsAppLink } from "@/lib/whatsapp";

const BUSINESS_TYPES = ["Arepas", "Panadería", "Restaurante", "Asadero / pollos", "Comidas rápidas", "Otro"];

export function ContactForm() {
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [business, setBusiness] = useState("");
  const [message, setMessage] = useState("");

  const valid = name.trim().length > 1 && message.trim().length > 3;

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) return;
    const text = [
      `Hola, soy ${name.trim()}${city.trim() ? ` de ${city.trim()}` : ""}.`,
      business ? `Tengo un negocio de: ${business}.` : null,
      "",
      message.trim(),
    ]
      .filter((l) => l !== null)
      .join("\n");
    window.open(buildWhatsAppLink(text), "_blank", "noopener,noreferrer");
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <label className="flex flex-col gap-2">
          <span className="text-[14px] font-medium text-brand-navy-dark">Nombre</span>
          <input className="field" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-[14px] font-medium text-brand-navy-dark">Ciudad</span>
          <input className="field" value={city} onChange={(e) => setCity(e.target.value)} autoComplete="address-level2" />
        </label>
      </div>

      <fieldset>
        <legend className="text-[14px] font-medium text-brand-navy-dark">Tipo de negocio</legend>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {BUSINESS_TYPES.map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setBusiness(business === b ? "" : b)}
              aria-pressed={business === b}
              className={`border px-4 py-2 text-[13.5px] transition-colors ${
                business === b ? "border-ink bg-ink text-paper-3" : "border-line text-ink hover:border-ink"
              }`}
            >
              {b}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="flex flex-col gap-2">
        <span className="text-[14px] font-medium text-brand-navy-dark">¿Qué necesitas?</span>
        <textarea
          className="field h-32 resize-none py-3"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Ej.: un horno panadero a gas para empezar a producir pan."
          required
        />
      </label>

      <button type="submit" disabled={!valid} className="btn-lux btn-lux-dark mt-1 h-12 w-full disabled:opacity-40">
        Enviar por WhatsApp <ArrowUpRight className="h-4 w-4" />
      </button>
    </form>
  );
}
