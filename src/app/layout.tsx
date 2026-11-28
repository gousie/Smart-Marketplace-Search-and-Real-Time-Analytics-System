import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "SmartWeb — Discover better finds", template: "%s | SmartWeb" },
  description: "Discover pre-loved laptops, phones, furniture and more. Browse local listings, save your favorites and give great things a new story on SmartWeb.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
