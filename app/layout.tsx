import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "一點點",
  description: "每天一點點，慢慢變成你想成為的人。",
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
