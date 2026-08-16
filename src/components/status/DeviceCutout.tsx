"use client";

import type { Device } from "@/types/device";
import { cn } from "@/lib/utils";

type DeviceCutoutProps = {
  device: Device;
};

export function DeviceCutout({ device }: DeviceCutoutProps) {
  const cutout = device.frame.cutout;
  if (!cutout) return null;

  const isIsland = device.frame.type === "dynamic-island";

  return (
    <div
      className={cn("dp-cutout", isIsland ? "island" : "notch")}
      style={{
        width: cutout.width,
        height: cutout.height,
        top: cutout.top,
        borderRadius: isIsland
          ? cutout.radius
          : `0 0 ${cutout.radius}px ${cutout.radius}px`,
      }}
      aria-hidden
    >
      {isIsland ? <span className="dp-island-camera" /> : null}
    </div>
  );
}
