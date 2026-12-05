import "./globals.css";
import type { Metadata, Viewport } from "next";
import "@fontsource-variable/sora";

export const metadata: Metadata = {
  title: "Sign in | Krownbraids Admin",
  description:
    "Sign in to the Krownbraids admin dashboard to manage your account and business.",
   icons: {
    icon: '/icon.png',
    shortcut: '/icon.png',
    apple: '/icon.png',
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#F6F3EE",
};

interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-dvh h-full antialiased font-[family-name:var(--font-sora)]">
        {children}
      </body>
    </html>
  );
}