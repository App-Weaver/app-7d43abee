import type { Metadata, Viewport } from "next";
import { PwaManager } from "@/components/PwaManager";
import { UpdateNotice } from "@/components/UpdateNotice";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: "#059669",
};

export const metadata: Metadata = {
  title: "Basket — Shopping lists",
  applicationName: "Basket",
  description: "Daily shopping lists with drag-and-drop ordering and shopping analytics.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Basket",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { url: "/icons/icon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        {children}
        <PwaManager />
        <UpdateNotice />
      </body>
    </html>
  );
}
