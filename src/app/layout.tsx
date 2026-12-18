import type { Metadata } from "next";
import { Instrument_Sans, Newsreader } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Optik ABC | Kacamata79 Semarang",
  description:
    "Optik ABC di Semarang: pilih frame lewat Face Match, pesan lensa sesuai resep, dan pantau pesanan kacamata.",
  icons: {
    icon: "/logo/logo.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${instrumentSans.variable} ${newsreader.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <Toaster closeButton position="bottom-right" richColors />
      </body>
    </html>
  );
}

