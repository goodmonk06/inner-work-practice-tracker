import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Inner Work Practice Tracker",
  description: "Track your meditation, breathwork, and mindfulness practices",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
