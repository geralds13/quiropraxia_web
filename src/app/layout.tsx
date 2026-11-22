import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { BookingProvider } from "@/components/BookingProvider";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Quiropraxia Bienestar | Cuidado cálido para tu cuerpo y bienestar",
  description:
    "Centro de quiropraxia y bienestar femenino: ajustes vertebrales, masajes terapéuticos, drenaje linfático, sauna y acompañamiento en el embarazo y posparto.",
  keywords: [
    "quiropraxia",
    "bienestar femenino",
    "masajes terapéuticos",
    "drenaje linfático",
    "prenatal",
    "postparto",
    "Tarapoto",
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-cream text-cocoa">
        <BookingProvider>
          <Navbar />
          <div className="flex flex-1 flex-col">{children}</div>
          <Footer />
        </BookingProvider>
      </body>
    </html>
  );
}
