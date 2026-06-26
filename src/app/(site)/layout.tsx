import Link from "next/link";
import SteerLogo from "@/components/SteerLogo";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="steer-theme">
      <header className="steer-header">
        <Link href="/network" className="steer-header-brand" aria-label="Steer Health">
          <SteerLogo />
        </Link>
        <nav className="steer-header-nav">
          <a href="https://steerhealth.io/">Platform</a>
          <a href="/network" className="active">
            Payer Network
          </a>
          <a href="https://steerhealth.io/contact" className="btn btn-primary btn-sm">
            Book a demo
          </a>
        </nav>
      </header>
      {children}
    </div>
  );
}
