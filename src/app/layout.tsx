import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Keuangan Keluarga — Dashboard Budgeting Multi-User",
  description:
    "Aplikasi pencatatan keuangan keluarga multi-user terintegrasi Android & Web dengan real-time sync dan Export Excel profesional.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={inter.variable}>
      <body className="font-sans antialiased bg-[#F4F7F6] text-slate-800">
        {children}
      </body>
    </html>
  );
}
