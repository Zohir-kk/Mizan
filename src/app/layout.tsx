import type { Metadata, Viewport } from "next";
import { Cairo } from "next/font/google";
import { ThemeToaster } from "@/components/layout/ThemeToaster";
import "./globals.css";

const cairo = Cairo({
  subsets: ["latin", "arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cairo",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "Mizan — Algerian BAC & Lycée English Writing Coach",
  description:
    "AI-powered English Written Expression evaluator and coach calibrated for Algerian 1AS, 2AS, and 3AS (BAC) students with bilingual English and Darja feedback.",
};

const COLOR_SCHEME_INIT_SCRIPT =
  'try{var s=localStorage.getItem("color-scheme");if(s==="light"||s==="dark"){var m=document.querySelector(\'meta[name="color-scheme"]\');if(m)m.content=s;}var p=location.pathname;if(p==="/ar"||p.indexOf("/ar/")===0){document.documentElement.dir="rtl";document.documentElement.lang="ar";}}catch(e){}';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cairo.variable} suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light dark" />
        <script
          dangerouslySetInnerHTML={{ __html: COLOR_SCHEME_INIT_SCRIPT }}
        />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#EEF2F6] text-[#0F172A] antialiased dark:bg-[#0B1117] dark:text-slate-100"
      >
        <a
          href="#main-workspace"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-[#0A382C] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white dark:focus:bg-emerald-500 dark:focus:text-slate-950"
        >
          Skip to workspace
        </a>
        {children}
        <ThemeToaster />
      </body>
    </html>
  );
}
