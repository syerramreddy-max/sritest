// Steer Health logo — self-contained SVG (mark + wordmark) so it scales crisply
// with no binary asset. Recreated to match the official brand: a navy spiral
// mark and a "Steer Health" wordmark (Steer bold, Health light).
//
// variant="dark"  → navy logo, for light backgrounds (white header/footer)
// variant="light" → white logo, for dark backgrounds (the navy hero)
//
// To use the exact official artwork instead, drop the file at
// public/steer-health-logo.svg and pass src to render it as an <img>.

const NAVY = "#1c2a66";

export default function SteerLogo({
  variant = "dark",
  size = 34,
  src,
}: {
  variant?: "dark" | "light";
  size?: number;
  src?: string;
}) {
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img className="steer-logo-img" src={src} alt="Steer Health" height={size} />
    );
  }

  const stroke = variant === "light" ? "#ffffff" : NAVY;

  return (
    <span className={`steer-logo steer-logo-${variant}`}>
      <svg
        className="steer-logo-mark"
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        role="img"
        aria-label="Steer Health"
      >
        {/* outer broken ring */}
        <path
          d="M40 14.5 A18 18 0 1 0 33 39.6"
          stroke={stroke}
          strokeWidth="4.4"
          strokeLinecap="round"
        />
        {/* inner broken ring, gap opposite the outer */}
        <path
          d="M16 36 A12 12 0 1 0 22 13"
          stroke={stroke}
          strokeWidth="4.4"
          strokeLinecap="round"
        />
        {/* center dot */}
        <circle cx="24" cy="24" r="3.4" fill={stroke} />
      </svg>
      <span className="steer-logo-word" aria-hidden>
        <span className="steer-logo-steer">Steer</span>
        <span className="steer-logo-health">Health</span>
      </span>
    </span>
  );
}
