import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "基金淨值相對低點分析",
  description: "用 mock data 分析基金目前淨值在歷史區間中的百分位與相對低點訊號。",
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
