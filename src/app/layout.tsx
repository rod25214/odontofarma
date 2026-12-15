import type { Metadata, Viewport } from "next";
import Image from "next/image";
import { Inter } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/components/auth-provider";
import { PwaRegister } from "@/components/pwa-register";
import "./globals.css";
import { cn } from "@/lib/utils";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "OdontoFarma",
  description: "Cálculo farmacológico odontopediátrico",
  icons: {
    icon: [{ url: "/Icon.png", type: "image/png" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    title: "OdontoFarma",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  // The bottom bar of the installed app takes this color at install time
  // (from the manifest), so it cannot follow the in-app light/dark toggle.
  // Use the dark theme background: oklch(0.145 0 0) = #0a0a0a. The two
  // light/dark metas below recolor the TOP bar when the in-app theme changes.
  themeColor: [
    { color: "#0a0a0a", media: "(prefers-color-scheme: dark)" },
    { color: "#ffffff", media: "(prefers-color-scheme: light)" },
  ],
  // Do NOT use viewportFit: "cover": in the installed app it makes the
  // page draw under the system navigation bar, and the seam shows as a
  // white line above the 3 buttons on every page. Without "cover" the
  // page stops above the bar and the bar takes the dark color above.
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={cn("h-full", "dark", "antialiased", inter.variable)}
    >
      <body className="min-h-full flex flex-col font-sans">
        <AuthProvider>{children}</AuthProvider>
        <PwaRegister />
        <a
          href="https://cursos.cruzeirodosul.edu.br/grad-odontologia-cruzeiro-do-sul/p"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Faculdade Cruzeiro do Sul - Odontologia"
          className="cruzeiro-badge fixed bottom-4 right-4 z-50 flex cursor-default items-center gap-0 rounded-2xl border border-border/70 bg-card/95 p-2 shadow-lg backdrop-blur-xl select-none"
        >
          <Image
            src="/cruzeiro-do-sul.png"
            alt="Universidade Cruzeiro do Sul"
            width={48}
            height={48}
            className="size-12 rounded-xl object-contain"
          />
          <span className="cruzeiro-text text-xs font-bold text-foreground">
            Faculdade Cruzeiro do Sul
          </span>
        </a>
        <style>{`
          .cruzeiro-badge .cruzeiro-text {
            max-width: 0;
            opacity: 0;
            overflow: hidden;
            white-space: nowrap;
            padding-left: 0;
            padding-right: 0;
            cursor: default;
            user-select: none;
            transition: max-width 500ms ease, opacity 500ms ease, padding-left 500ms ease, padding-right 500ms ease;
          }
          .cruzeiro-badge {
            cursor: default;
            transition: background-color 300ms ease, border-color 300ms ease;
          }
          .cruzeiro-badge:hover {
            background-color: rgba(59, 130, 246, 0.12);
            border-color: rgba(59, 130, 246, 0.35);
          }
          .cruzeiro-badge:hover .cruzeiro-text {
            max-width: 12rem;
            opacity: 1;
            padding-left: 0.5rem;
            padding-right: 0.25rem;
          }
        `}</style>
        <Toaster />
      </body>
    </html>
  );
}
