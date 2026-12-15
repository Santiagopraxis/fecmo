/**
 * Almacenamiento mínimo de pedidos y PQR en Redis (Upstash) por su API REST, sin dependencias.
 * Se activa con UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN
 * (o KV_REST_API_URL + KV_REST_API_TOKEN, los nombres que deja la integración de Vercel).
 * Si no está configurado, `isStoreConfigured()` es false y quien llama decide qué hacer.
 */
const URL = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL ?? "";
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN ?? "";

export function isStoreConfigured(): boolean {
  return Boolean(URL && TOKEN);
}

async function command<T = unknown>(cmd: (string | number)[]): Promise<T | null> {
  if (!isStoreConfigured()) return null;
  const res = await fetch(URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmd),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Redis ${cmd[0]} falló: ${res.status}`);
  const data = (await res.json()) as { result?: T; error?: string };
  if (data.error) throw new Error(`Redis ${cmd[0]}: ${data.error}`);
  return (data.result ?? null) as T | null;
}

export async function setJSON(key: string, value: unknown): Promise<void> {
  await command(["SET", key, JSON.stringify(value)]);
}

export async function getJSON<T>(key: string): Promise<T | null> {
  const raw = await command<string>(["GET", key]);
  return raw ? (JSON.parse(raw) as T) : null;
}

/** Guarda solo si la clave no existe. Devuelve true si la guardó (sirve para no procesar dos veces). */
export async function setOnce(key: string, value: string, ttlSeconds: number): Promise<boolean> {
  const r = await command<string>(["SET", key, value, "NX", "EX", ttlSeconds]);
  return r === "OK";
}

/** Agrega al inicio de una lista (historial de pedidos / PQR). */
export async function pushToList(key: string, value: string): Promise<void> {
  await command(["LPUSH", key, value]);
}

/** Contador con vencimiento; sirve para limitar intentos por IP. */
export async function incrWithTTL(key: string, ttlSeconds: number): Promise<number> {
  const n = (await command<number>(["INCR", key])) ?? 0;
  if (n === 1) await command(["EXPIRE", key, ttlSeconds]);
  return n;
}

export async function exists(key: string): Promise<boolean> {
  return ((await command<number>(["EXISTS", key])) ?? 0) > 0;
}

export async function setWithTTL(key: string, value: string, ttlSeconds: number): Promise<void> {
  await command(["SET", key, value, "EX", ttlSeconds]);
}
