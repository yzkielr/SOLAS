import type { Metadata } from "next";
import "./globals.css";
import { SolanaWalletProvider } from "@/components/WalletProvider";
import { LangProvider } from "@/lib/langContext";
import { Fraunces, DM_Mono, Figtree } from "next/font/google";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces" });
const dmMono   = DM_Mono({ subsets: ["latin"], variable: "--font-dm-mono", weight: ["400","500"] });
const figtree  = Figtree({ subsets: ["latin"], variable: "--font-figtree", weight: ["300","400","500","600"] });

export const metadata: Metadata = {
  title: "Solas — Koperasi On-Chain",
  description: "Koperasi simpan pinjam transparan di Solana",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${fraunces.variable} ${dmMono.variable} ${figtree.variable}`}>
      <body>
        <LangProvider>
          <SolanaWalletProvider>
            {children}
          </SolanaWalletProvider>
        </LangProvider>
      </body>
    </html>
  );
}