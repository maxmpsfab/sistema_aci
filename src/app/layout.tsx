import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SaciProvider } from "@/lib/data/saci-store";
import { AppShell } from "@/components/layout/AppShell";
import { PwaManager } from "@/components/pwa/PwaManager";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SACI — Sistema da Assessoria de Controle Interno",
  description:
    "Sistema Multi-OM de Controle Interno, Tarefas, Prestação de Contas, Legislações, Inventários e Gestão de Riscos.",
  applicationName: "SACI",
  appleWebApp: {
    capable: true,
    title: "SACI",
    statusBarStyle: "default",
  },
  formatDetection: { telephone: false },
  icons: {
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#00277A",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#F1F4F7] text-slate-800">
        <SaciProvider>
          <AppShell>{children}</AppShell>
        </SaciProvider>
        <PwaManager />
      </body>
    </html>
  );
}
