"use client";

type BatteryIconProps = {
  level: number;
  showPercent?: boolean;
  className?: string;
};

/** iOS-like battery outline + fill. Level is simulated (0–100). */
export function BatteryIcon({
  level,
  showPercent = false,
  className,
}: BatteryIconProps) {
  const pct = Math.max(0, Math.min(100, Math.round(level)));
  const fillWidth = Math.max(2, Math.round((pct / 100) * 18));

  return (
    <span className={className} aria-hidden>
      {showPercent ? <span className="dp-battery-pct">{pct}</span> : null}
      <span className="dp-battery-body">
        <span className="dp-battery-fill" style={{ width: fillWidth }} />
        <span className="dp-battery-cap" />
      </span>
    </span>
  );
}
