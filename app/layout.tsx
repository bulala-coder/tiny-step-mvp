import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  applicationName: "一點點",
  title: "一點點｜TinyStep",
  description: "每天一點點，慢慢變成你想成為的人。",
  appleWebApp: {
    capable: true,
    title: "一點點",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#8FB996",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-Hant" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
