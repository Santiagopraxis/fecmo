import type { NextConfig } from "next";

/**
 * Encabezados de seguridad. La política de contenido (CSP) permite solo lo que la web usa hoy:
 * recursos propios, imágenes en data:/blob:, y la redirección a la pasarela de Wompi.
 * Si se agrega un script externo (Google Analytics, Meta Pixel…), hay que sumarlo aquí.
 */
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'" + (process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""),
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'" + (process.env.NODE_ENV === "development" ? " ws:" : ""),
  "frame-src 'none'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://checkout.wompi.co",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 90],
  },
  // fecmo.vercel.app es solo la dirección técnica de Vercel: se redirige al dominio oficial para no duplicar contenido en Google.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "fecmo.vercel.app" }],
        destination: "https://www.industriasfecmo.com/:path*",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;
