"use client";

type WifiIconProps = {
  strength: number;
  className?: string;
};

/** Monochrome Wi-Fi mark via inline SVG (0–3). */
export function WifiIcon({ strength, className }: WifiIconProps) {
  const level = Math.max(0, Math.min(3, Math.round(strength)));

  return (
    <svg
      className={className}
      width="16"
      height="12"
      viewBox="0 0 16 12"
      aria-hidden
    >
      <path
        d="M1.2 4.2c3.7-3.6 9.9-3.6 13.6 0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity={level >= 3 ? 1 : 0.28}
      />
      <path
        d="M3.4 6.5c2.5-2.4 6.7-2.4 9.2 0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity={level >= 2 ? 1 : 0.28}
      />
      <path
        d="M5.7 8.8c1.3-1.2 3.3-1.2 4.6 0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity={level >= 1 ? 1 : 0.28}
      />
      <circle cx="8" cy="10.6" r="1.15" fill="currentColor" />
    </svg>
  );
}
