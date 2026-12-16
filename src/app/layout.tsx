import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Noto_Sans, Noto_Sans_Coptic } from "next/font/google";
import { NavigationProgress } from "@/components/navigation-progress";
import { getLocale } from "@/i18n/get-dictionary";
import "./globals.css";

const notoSans = Noto_Sans({
  variable: "--font-noto",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "600"],
  display: "swap",
  preload: true,
});

const notoCoptic = Noto_Sans_Coptic({
  variable: "--font-coptic",
  subsets: ["coptic"],
  weight: "400",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "Sécurité Express Admin",
  description: "Gestion centrale des postes de patrouille et foyers TTGO T-Call",
  applicationName: "Sécurité Express",
  icons: {
    icon: [{ url: "/icon", type: "image/png" }],
    apple: [{ url: "/apple-icon", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    title: "Sécurité Express",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#c1121f",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();

  return (
    <html lang={locale} suppressHydrationWarning>
      <body
        className={`${notoSans.variable} ${notoCoptic.variable} antialiased`}
        suppressHydrationWarning
      >
        <Suspense fallback={null}>
          <NavigationProgress />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
