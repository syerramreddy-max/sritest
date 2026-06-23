"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconDashboard, IconBoard, IconPlus, IconWaitlist, IconScope, IconRoom, IconMask, IconNurse,
  IconShield, IconGate, IconChat, IconRisk, IconChart, IconSparkle, IconLibrary, IconProtocol,
  IconPlug, IconTeam,
} from "./icons";

interface Item {
  href: string;
  label: string;
  icon: React.ReactNode;
}
interface Group {
  label: string;
  items: Item[];
}

const NAV: Group[] = [
  {
    label: "Scheduling",
    items: [
      { href: "/", label: "Dashboard", icon: <IconDashboard /> },
      { href: "/schedule", label: "Schedule Board", icon: <IconBoard /> },
      { href: "/booking/new", label: "New Booking", icon: <IconPlus /> },
      { href: "/waitlist", label: "Waitlist", icon: <IconWaitlist /> },
    ],
  },
  {
    label: "Resources",
    items: [
      { href: "/scopes", label: "Scope Tracker", icon: <IconScope /> },
      { href: "/rooms", label: "Room Manager", icon: <IconRoom /> },
      { href: "/anesthesia", label: "Anesthesia Calendar", icon: <IconMask /> },
      { href: "/nursing", label: "Nursing Grid", icon: <IconNurse /> },
    ],
  },
  {
    label: "Readiness",
    items: [
      { href: "/prep", label: "Prep Compliance", icon: <IconShield /> },
      { href: "/gates", label: "Pre-Procedure Gates", icon: <IconGate /> },
      { href: "/communications", label: "Patient Comms", icon: <IconChat /> },
    ],
  },
  {
    label: "Intelligence",
    items: [
      { href: "/risk", label: "Cancellation Risk", icon: <IconRisk /> },
      { href: "/analytics", label: "Utilization Analytics", icon: <IconChart /> },
      { href: "/recommendations", label: "AI Recommendations", icon: <IconSparkle /> },
    ],
  },
  {
    label: "Configuration",
    items: [
      { href: "/procedures", label: "Procedure Library", icon: <IconLibrary /> },
      { href: "/protocols", label: "Protocol Manager", icon: <IconProtocol /> },
      { href: "/settings", label: "Integrations", icon: <IconPlug /> },
      { href: "/team", label: "Team & Roles", icon: <IconTeam /> },
    ],
  },
];

export default function Sidebar() {
  const path = usePathname();
  const isActive = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
  return (
    <aside className="sidebar">
      <div className="sb-brand">
        <span className="sb-mark">◳</span>
        <span className="sb-word">
          SteerProcedure<small>Steer Health</small>
        </span>
      </div>
      <nav className="sb-nav">
        {NAV.map((g) => (
          <div className="sb-group" key={g.label}>
            <div className="sb-group-label">{g.label}</div>
            {g.items.map((it) => (
              <Link key={it.href} href={it.href} className={`sb-link ${isActive(it.href) ? "active" : ""}`}>
                {it.icon}
                <span>{it.label}</span>
              </Link>
            ))}
          </div>
        ))}
      </nav>
      <div className="sb-foot">
        Every Scope. Every Room.
        <br />
        Perfectly Orchestrated.
      </div>
    </aside>
  );
}
