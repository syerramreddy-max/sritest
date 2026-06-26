// Steer Health logo — a self-contained SVG mark + wordmark so it scales crisply
// at any size with no binary asset. The mark is a navigation arrow (you "steer"
// patients to the right care); colors come from the app's brand tokens.
//
// variant="dark"  → for light backgrounds (white header/footer)
// variant="light" → for dark backgrounds (the teal hero)

export default function SteerLogo({
  variant = "dark",
  size = 32,
}: {
  variant?: "dark" | "light";
  size?: number;
}) {
  const tileFill = variant === "light" ? "#ffffff" : "url(#steerGrad)";
  const arrowFill = variant === "light" ? "var(--brand-dark)" : "#ffffff";

  return (
    <span className={`steer-logo steer-logo-${variant}`}>
      <svg
        className="steer-logo-mark"
        width={size}
        height={size}
        viewBox="0 0 36 36"
        role="img"
        aria-label="Steer Health"
      >
        <defs>
          <linearGradient id="steerGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#0e7c86" />
            <stop offset="1" stopColor="#0a5d65" />
          </linearGradient>
        </defs>
        <rect width="36" height="36" rx="10" fill={tileFill} />
        {/* navigation / steer arrow */}
        <path d="M18 8 L27 28 L18 23.2 L9 28 Z" fill={arrowFill} />
      </svg>
      <span className="steer-logo-word" aria-hidden>
        <span className="steer-logo-steer">Steer</span>{" "}
        <span className="steer-logo-health">Health</span>
      </span>
    </span>
  );
}
