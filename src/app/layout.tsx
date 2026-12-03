import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Manrope } from "next/font/google";
import { GlobalAlert } from "@/components/organisms/feedback/global-alert";
import { GlobalLoader } from "@/components/organisms/feedback/global-loader";
import { AuthProvider } from "@/providers/auth-provider";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Llmatiba — Panel administrativo",
  description:
    "Panel administrativo para la gestión de productos, inventario, ofertas y operación de Llmatiba.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: "#f2f2f2",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${manrope.variable} ${instrumentSerif.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <GlobalLoader />
        <GlobalAlert />
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
