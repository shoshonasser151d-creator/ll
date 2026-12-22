import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Inter, Space_Grotesk } from "next/font/google";
import { StoreProvider } from "@/lib/store";
import { PreviewControl } from "@/components/PreviewControl";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const grotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-grotesk",
  weight: ["500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "TECHVERSE — Explore Your Home. Discover Your Tech.",
  description:
    "TECHVERSE is a room-based electronics store. Explore an interactive smart home and discover smarter technology for every corner of your home.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F8F9FC",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${grotesk.variable}`}>
      <body className="font-sans antialiased">
        <StoreProvider>
          {children}
          <PreviewControl />
        </StoreProvider>
      </body>
    </html>
  );
}
