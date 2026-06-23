import React from "react";

// Lightweight Lucide-style line icons (stroke-based), so we ship no icon dep.
type P = { size?: number; className?: string; style?: React.CSSProperties };
const base = (size = 18, className = "ico", style?: React.CSSProperties): React.SVGProps<SVGSVGElement> => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  className,
  style,
});

export const IconDashboard = ({ size, className, style }: P) => (
  <svg {...base(size, className, style)}><rect x="3" y="3" width="7" height="9" /><rect x="14" y="3" width="7" height="5" /><rect x="14" y="12" width="7" height="9" /><rect x="3" y="16" width="7" height="5" /></svg>
);
export const IconBoard = ({ size, className, style }: P) => (
  <svg {...base(size, className, style)}><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18M9 4v16M15 4v16" /></svg>
);
export const IconPlus = ({ size, className, style }: P) => (
  <svg {...base(size, className, style)}><path d="M12 5v14M5 12h14" /></svg>
);
export const IconWaitlist = ({ size, className, style }: P) => (
  <svg {...base(size, className, style)}><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" /></svg>
);
export const IconScope = ({ size, className, style }: P) => (
  <svg {...base(size, className, style)}><circle cx="6" cy="18" r="3" /><path d="M6 15V8a4 4 0 0 1 4-4h2a4 4 0 0 1 4 4v2a3 3 0 0 0 3 3h1" /></svg>
);
export const IconRoom = ({ size, className, style }: P) => (
  <svg {...base(size, className, style)}><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M7 14h10M7 14v-2a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3v2M9 18v2M15 18v2" /></svg>
);
export const IconMask = ({ size, className, style }: P) => (
  <svg {...base(size, className, style)}><path d="M4 8c0-1 1-2 3-2h10c2 0 3 1 3 2 0 5-3 9-8 9S4 13 4 8Z" /><path d="M9 10h0M15 10h0M2 9l2 1M22 9l-2 1" /></svg>
);
export const IconNurse = ({ size, className, style }: P) => (
  <svg {...base(size, className, style)}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0M12 5v4M10 6h4" /></svg>
);
export const IconShield = ({ size, className, style }: P) => (
  <svg {...base(size, className, style)}><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3Z" /><path d="M9 12l2 2 4-4" /></svg>
);
export const IconGate = ({ size, className, style }: P) => (
  <svg {...base(size, className, style)}><circle cx="6" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="18" cy="12" r="2" /></svg>
);
export const IconChat = ({ size, className, style }: P) => (
  <svg {...base(size, className, style)}><path d="M21 12a8 8 0 0 1-11.3 7.3L3 21l1.7-6.7A8 8 0 1 1 21 12Z" /></svg>
);
export const IconRisk = ({ size, className, style }: P) => (
  <svg {...base(size, className, style)}><path d="M12 3l9 16H3L12 3Z" /><path d="M12 10v4M12 17h.01" /></svg>
);
export const IconChart = ({ size, className, style }: P) => (
  <svg {...base(size, className, style)}><path d="M3 3v18h18" /><path d="M7 15l3-4 3 2 4-6" /></svg>
);
export const IconSparkle = ({ size, className, style }: P) => (
  <svg {...base(size, className, style)}><path d="M12 3l1.8 4.8L18.6 9.6 13.8 11.4 12 16.2 10.2 11.4 5.4 9.6 10.2 7.8 12 3Z" /><path d="M19 14l.7 1.8L21.5 16.5 19.7 17.2 19 19l-.7-1.8L16.5 16.5 18.3 15.8 19 14Z" /></svg>
);
export const IconLibrary = ({ size, className, style }: P) => (
  <svg {...base(size, className, style)}><path d="M4 4h6v16H4zM14 4h6v16h-6zM7 8h0M17 8h0" /></svg>
);
export const IconProtocol = ({ size, className, style }: P) => (
  <svg {...base(size, className, style)}><path d="M9 3h6l3 3v15H6V3h3Z" /><path d="M9 11l1.5 1.5L13 10M9 16h6" /></svg>
);
export const IconPlug = ({ size, className, style }: P) => (
  <svg {...base(size, className, style)}><path d="M9 2v6M15 2v6M7 8h10v3a5 5 0 0 1-10 0V8ZM12 16v6" /></svg>
);
export const IconTeam = ({ size, className, style }: P) => (
  <svg {...base(size, className, style)}><circle cx="9" cy="8" r="3" /><path d="M3 20a6 6 0 0 1 12 0M16 5.5a3 3 0 0 1 0 5.8M21 20a6 6 0 0 0-4-5.6" /></svg>
);
export const IconReprocess = ({ size, className, style }: P) => (
  <svg {...base(size, className, style)}><path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5" /></svg>
);
export const IconClock = ({ size, className, style }: P) => (
  <svg {...base(size, className, style)}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
);
export const IconCheck = ({ size, className, style }: P) => (
  <svg {...base(size, className, style)}><path d="M20 6L9 17l-5-5" /></svg>
);
export const IconX = ({ size, className, style }: P) => (
  <svg {...base(size, className, style)}><path d="M18 6L6 18M6 6l12 12" /></svg>
);
export const IconAlert = ({ size, className, style }: P) => (
  <svg {...base(size, className, style)}><circle cx="12" cy="12" r="9" /><path d="M12 8v4M12 16h.01" /></svg>
);
export const IconChevron = ({ size, className, style }: P) => (
  <svg {...base(size, className, style)}><path d="M9 18l6-6-6-6" /></svg>
);
export const IconUser = ({ size, className, style }: P) => (
  <svg {...base(size, className, style)}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>
);
export const IconSearch = ({ size, className, style }: P) => (
  <svg {...base(size, className, style)}><circle cx="11" cy="11" r="7" /><path d="M21 21l-4-4" /></svg>
);
