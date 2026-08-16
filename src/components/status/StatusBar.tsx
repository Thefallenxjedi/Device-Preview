"use client";

import type { Device, Orientation } from "@/types/device";
import { cn } from "@/lib/utils";
import { StatusTime } from "@/components/status/StatusTime";
import { CellularSignal } from "@/components/status/CellularSignal";
import { WifiIcon } from "@/components/status/WifiIcon";
import { BatteryIcon } from "@/components/status/BatteryIcon";

type StatusBarProps = {
  device: Device;
  orientation: Orientation;
};

/**
 * Device-chrome status strip. Lives in the reserved top safe-area band —
 * never overlaid on the website and never injected into page DOM.
 */
export function StatusBar({ device, orientation }: StatusBarProps) {
  const { statusBar, frame } = device;
  const safe =
    orientation === "landscape"
      ? device.safeArea.landscape
      : device.safeArea.portrait;

  const height =
    orientation === "landscape"
      ? Math.max(safe.top || 0, 22)
      : statusBar.height;

  const padX =
    orientation === "landscape"
      ? Math.max(safe.left, safe.right, 16)
      : frame.type === "dynamic-island"
        ? 34
        : 28;

  const timeFirst = statusBar.time.position === "left";
  const icons = (
    <span
      className="dp-status-icons"
      style={{ gap: statusBar.icons.gap }}
    >
      <CellularSignal
        strength={statusBar.signal.strength}
        className="dp-signal"
      />
      <WifiIcon strength={statusBar.wifi.strength} className="dp-wifi" />
      <BatteryIcon
        level={statusBar.battery.level}
        showPercent={statusBar.battery.showPercent}
        className="dp-battery"
      />
    </span>
  );

  return (
    <div
      className={cn(
        "dp-statusbar",
        statusBar.theme === "light" ? "theme-light" : "theme-dark",
        frame.type === "dynamic-island" && "island",
        frame.type === "notch" && "notch"
      )}
      style={{
        height: "100%",
        minHeight: height,
        paddingLeft: padX,
        paddingRight: padX,
      }}
      aria-hidden
    >
      {timeFirst ? (
        <>
          <StatusTime className="dp-time" />
          {icons}
        </>
      ) : (
        <>
          {icons}
          <StatusTime className="dp-time" />
        </>
      )}
    </div>
  );
}
