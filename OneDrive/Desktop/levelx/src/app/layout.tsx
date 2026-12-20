import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tezly — Shop smarter. Live better.",
  description:
    "A neighbourhood grocery companion for thoughtful shopping, meal planning, and everyday essentials.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
