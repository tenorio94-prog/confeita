import type { Metadata, Viewport } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import "./globals.css";
import { PwaRegistrar } from "@/components/PwaRegistrar";
import { APP_URL, IS_PRODUCTION } from "@/lib/site";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#8C3B2B",
};

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  applicationName: "Confeita",
  title: "Confeita — Gestão de Encomendas & Catálogo para Confeiteiras",
  description:
    "Organize agenda de entregas, encomendas personalizadas, histórico de clientes e catálogo online com pedidos no WhatsApp.",
  manifest: "/manifest.webmanifest",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "/",
    siteName: "Confeita",
    title: "Confeita — Gestão de Encomendas & Catálogo para Confeiteiras",
    description:
      "Cardápio online para confeiteiras: receba encomendas com sabor, data e sinal de 50% no Pix direto no WhatsApp.",
    images: [
      {
        url: "/images/og-confeita.jpg",
        width: 1200,
        height: 630,
        alt: "Confeita — Cardápio Online e Agenda para Confeiteiras",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Confeita — Gestão de Encomendas para Confeiteiras",
    description:
      "Agenda de entregas, comandas vivas e catálogo online com pedidos no WhatsApp.",
    images: ["/images/og-confeita.jpg"],
  },
  appleWebApp: {
    capable: true,
    title: "Confeita",
    statusBarStyle: "default",
  },
  other: {
    "apple-mobile-web-app-capable": "yes",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  robots: {
    index: IS_PRODUCTION,
    follow: IS_PRODUCTION,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${fraunces.variable} ${dmSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <PwaRegistrar />
        {children}
      </body>
    </html>
  );
}
