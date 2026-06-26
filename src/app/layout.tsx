import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Steer Health",
  description: "Steer Health — the AI-powered patient growth and automation platform.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
