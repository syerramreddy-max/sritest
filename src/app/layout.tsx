import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Steer Health",
  description:
    "Steer Health patient experiences — intake, activation, and care navigation.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
