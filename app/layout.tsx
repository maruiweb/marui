import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Saira_Stencil } from "next/font/google";
import { cs } from "@/lib/content";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  variable: "--font-jetbrains",
  display: "swap",
});

const saira = Saira_Stencil({
  weight: "400",
  subsets: ["latin", "latin-ext"],
  variable: "--font-saira",
  display: "swap",
});

export const metadata: Metadata = {
  title: cs.meta.title,
  description: cs.meta.description,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="cs"
      className={`${inter.variable} ${mono.variable} ${saira.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-bg font-sans text-text">{children}</body>
    </html>
  );
}
