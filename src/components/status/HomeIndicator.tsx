"use client";

import type { Device } from "@/types/device";

type HomeIndicatorProps = {
  device: Device;
};

export function HomeIndicator({ device }: HomeIndicatorProps) {
  const home = device.frame.homeIndicator;
  return (
    <div
      className="dp-home-indicator"
      style={{
        width: home.width,
        height: home.height,
      }}
      aria-hidden
    />
  );
}
