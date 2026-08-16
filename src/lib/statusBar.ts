import type {
  Device,
  DeviceDefinition,
  StatusBarConfig,
  StatusBarTheme,
} from "@/types/device";

export function formatStatusTime(date = new Date()): string {
  return date.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function createIosStatusBar(
  safeAreaTop: number,
  overrides?: Partial<StatusBarConfig> & {
    theme?: StatusBarTheme;
  }
): StatusBarConfig {
  return {
    platform: "ios",
    theme: overrides?.theme ?? "dark",
    height: overrides?.height ?? safeAreaTop,
    time: { position: "left", ...overrides?.time },
    icons: { position: "right", gap: 7, ...overrides?.icons },
    battery: {
      level: 87,
      showPercent: false,
      ...overrides?.battery,
    },
    signal: {
      strength: 4,
      ...overrides?.signal,
    },
    wifi: {
      strength: 3,
      ...overrides?.wifi,
    },
  };
}

export function withStatusBar(device: DeviceDefinition): Device {
  return {
    ...device,
    statusBar: createIosStatusBar(device.safeArea.portrait.top),
  };
}

/** Ms until the next minute boundary (+ small buffer). */
export function msUntilNextMinute(now = new Date()): number {
  return (
    (60 - now.getSeconds()) * 1000 - now.getMilliseconds() + 50
  );
}
