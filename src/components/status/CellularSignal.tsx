"use client";

type CellularSignalProps = {
  strength: number;
  className?: string;
};

/** iOS-style 4-bar cellular indicator (0–4). Pure CSS bars. */
export function CellularSignal({ strength, className }: CellularSignalProps) {
  const level = Math.max(0, Math.min(4, Math.round(strength)));
  const heights = [4, 6, 8, 11];

  return (
    <span className={className} aria-hidden>
      {heights.map((h, index) => (
        <span
          key={index}
          className="dp-signal-bar"
          style={{
            height: h,
            opacity: index < level ? 1 : 0.28,
          }}
        />
      ))}
    </span>
  );
}
