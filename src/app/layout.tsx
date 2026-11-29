import type { Metadata } from "next";
import { Montserrat, Source_Serif_4, Source_Sans_3 } from "next/font/google";
import { DragGuard } from "@/components/DragGuard";
import "./globals.css";

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
  variable: "--font-source-serif-4",
});

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-source-sans-3",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-montserrat",
});

export const metadata: Metadata = {
  title: {
    default: "Datamex College of Saint Adeline – Parañaque",
    template: "%s | Datamex College of Saint Adeline – Parañaque",
  },
  description:
    "Official campus guide for Datamex College of Saint Adeline – Parañaque. Offering Basic Education (Kinder–Grade 10), Senior High School (ABM, HUMSS, GAS, ICT, HE), and 4-Year BS Information Technology.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${sourceSerif.variable} ${sourceSans.variable} ${montserrat.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-surface-canvas text-text-primary font-sans antialiased">
        <DragGuard />
        {children}
      </body>
    </html>
  );
}
