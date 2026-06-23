import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import { StoreProvider } from "@/lib/store";
import { ToastProvider } from "@/components/ui";

export const metadata: Metadata = {
  title: "SteerProcedure — AI-Native GI Orchestration | Steer Health",
  description:
    "The definitive end-to-end GI procedure scheduling and orchestration engine. Every Scope. Every Room. Every Patient. Perfectly Orchestrated.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <StoreProvider>
          <ToastProvider>
            <div className="app">
              <Sidebar />
              <div className="main">{children}</div>
            </div>
          </ToastProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
