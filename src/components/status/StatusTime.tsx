"use client";

import { useEffect, useState } from "react";
import { formatStatusTime, msUntilNextMinute } from "@/lib/statusBar";

/** Live clock that updates once per minute (no per-second timer). */
export function StatusTime({ className }: { className?: string }) {
  const [label, setLabel] = useState(() => formatStatusTime());

  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval> | undefined;
    const timeoutId = setTimeout(() => {
      setLabel(formatStatusTime());
      intervalId = setInterval(() => {
        setLabel(formatStatusTime());
      }, 60_000);
    }, msUntilNextMinute());

    return () => {
      clearTimeout(timeoutId);
      if (intervalId) clearInterval(intervalId);
    };
  }, []);

  return <span className={className}>{label}</span>;
}
