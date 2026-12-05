import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import { MobileHeader, Sidebar, TabBar } from "@/components/Shell";
import "./globals.css";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });

export const metadata: Metadata = {
  title: "TINA · cuida a quien cuida",
  description: "TINA conecta a la escuela con las familias de niños y niñas neurodivergentes.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f1f4fc",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CL" className={manrope.variable}>
      <body className="font-sans text-tina-ink antialiased">
        <div className="min-h-dvh lg:flex lg:h-dvh lg:gap-6 lg:p-6">
          <Sidebar />
          <MobileHeader />
          <main className="min-w-0 flex-1 px-4 pb-28 pt-2 lg:h-full lg:p-0">{children}</main>
          <TabBar />
        </div>
      </body>
    </html>
  );
}
