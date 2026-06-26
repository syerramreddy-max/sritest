import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FastTrackOrtho — Ortho & Spine Intake by Steer Health",
  description:
    "Tell us where it hurts. FastTrackOrtho triages your ortho or spine injury and connects you to the right specialist.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="app-header">
          <div className="logo">
            <span className="logo-mark" aria-hidden>
              ⊹
            </span>
            <span>
              <span className="fast">FastTrack</span>Ortho
            </span>
          </div>
          <nav className="header-nav">
            <a href="/network">Payer Network</a>
          </nav>
          <span className="header-tag">by Steer Health · Ortho &amp; Spine</span>
        </header>
        {children}
      </body>
    </html>
  );
}
