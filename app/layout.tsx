import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Basket — Shopping lists",
  description: "Daily shopping lists with drag-and-drop ordering and shopping analytics.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
