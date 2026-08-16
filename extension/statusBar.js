export function formatStatusTime(date = new Date()) {
  return date.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function createIosStatusBar(safeAreaTop, overrides = {}) {
  return {
    platform: "ios",
    theme: overrides.theme ?? "dark",
    height: overrides.height ?? safeAreaTop,
    time: { position: "left", ...overrides.time },
    icons: { position: "right", gap: 7, ...overrides.icons },
    battery: {
      level: 87,
      showPercent: false,
      ...overrides.battery,
    },
    signal: {
      strength: 4,
      ...overrides.signal,
    },
    wifi: {
      strength: 3,
      ...overrides.wifi,
    },
  };
}

export function withStatusBar(device) {
  return {
    ...device,
    statusBar: createIosStatusBar(device.safeArea.portrait.top),
  };
}

export function msUntilNextMinute(now = new Date()) {
  return (60 - now.getSeconds()) * 1000 - now.getMilliseconds() + 50;
}
