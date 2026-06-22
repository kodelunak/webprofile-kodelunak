import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kodelunak - Software Consultant & Software House",
  description:
    "Profil company software consultant dan software house untuk website, dashboard, integrasi sistem, dan produk digital.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
