import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Activate — Steer Health ClinTrials",
  description:
    "Securely verify your identity to see the clinical research program you've been matched to.",
  robots: { index: false, follow: false },
};

export default function ActivateLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
