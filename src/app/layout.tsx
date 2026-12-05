import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CV AI — AI Resume Builder",
  description: "Build a world-class resume in minutes. EN/UZ/RU.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}