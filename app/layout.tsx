import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { WhatsAppFloatButton } from "@/components/site/WhatsAppFloatButton";
import { Toaster } from "@/components/ui/sonner";
import { SmoothScroll } from "@/components/site/SmoothScroll";
import { MotionProvider } from "@/components/site/MotionProvider";
import { getAllCategories, getCategoryFromPrice, getCategoryImage } from "@/lib/products";
import { SITE_URL } from "@/lib/company";
import { jsonLdString, organizationJsonLd } from "@/lib/seo";

// Tipografías de marca guardadas en el proyecto (licencia SIL OFL): la compilación ya no depende de
// descargar Google Fonts, que hizo fallar despliegues cuando Google no respondió a tiempo.
const spartan = localFont({
  src: "./fonts/league-spartan-latin-var.woff2",
  variable: "--font-spartan",
  weight: "100 900",
  display: "swap",
});

const inter = localFont({
  src: "./fonts/inter-latin-var.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Industrias FECMO | Maquinaria Industrial para Alimentos",
    template: "%s | Industrias FECMO",
  },
  description:
    "Fabricantes de maquinaria industrial sobre pedido para el sector de alimentos en Colombia: laminadoras de arepas, hornos, freidoras, molinos, túneles para arepas, estufas y más. Asesoría, garantía y envíos a todo el país.",
  openGraph: {
    type: "website",
    locale: "es_CO",
    siteName: "Industrias FECMO",
    images: [{ url: "/editorial/panaderia.jpg", width: 2000, height: 1125, alt: "Hornos industriales FECMO en una panadería" }],
  },
  twitter: { card: "summary_large_image" },
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
  other: {
    "facebook-domain-verification": "nndm5vzgw1kukqaul3ufclkro8p44j",
  },
};

export const viewport: Viewport = {
  themeColor: "#062c47",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const categories = getAllCategories();
  const images = Object.fromEntries(categories.map((c) => [c.slug, getCategoryImage(c.slug)]));
  const fromPrices = Object.fromEntries(categories.map((c) => [c.slug, getCategoryFromPrice(c.slug)]));

  return (
    <html lang="es" className={`${spartan.variable} ${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(organizationJsonLd()) }} />
        <SmoothScroll />
        <MotionProvider>
          <Header categories={categories} images={images} fromPrices={fromPrices} />
          <main className="flex-1">{children}</main>
          <Footer categories={categories} />
        </MotionProvider>
        <WhatsAppFloatButton />
        <Toaster position="bottom-center" />
      </body>
    </html>
  );
}
