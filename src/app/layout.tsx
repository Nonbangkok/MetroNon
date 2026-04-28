import type { Metadata, Viewport } from "next";
import { Space_Grotesk, JetBrains_Mono, Great_Vibes } from "next/font/google";
import "./globals.css";
import { ThemeBootstrap } from "@/components/ThemeBootstrap";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

const greatVibes = Great_Vibes({
  weight: "400",
  variable: "--font-great-vibes",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "MetroNon — Premium Metronome",
  description:
    "A precision metronome for musicians. Sequencing, profiles, gestures, and beautiful design.",
  applicationName: "MetroNon",
  appleWebApp: {
    capable: true,
    title: "MetroNon",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0a0b0d" },
    { media: "(prefers-color-scheme: light)", color: "#f5f5f4" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="midnight"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${jetbrainsMono.variable} ${greatVibes.variable} h-full antialiased`}
    >
      <body className="h-dvh flex flex-col overflow-hidden">
        <ThemeBootstrap />
        <ServiceWorkerRegister />
        {children}
      </body>
    </html>
  );
}
