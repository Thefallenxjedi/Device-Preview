import type { Device, Orientation } from "@/types/device";

const STORAGE_KEYS = {
  url: "device-preview:url",
  deviceId: "device-preview:deviceId",
  scale: "device-preview:scale",
  scaleMode: "device-preview:scaleMode",
  orientation: "device-preview:orientation",
  osDisplayMode: "device-preview:osDisplayMode",
  showDeviceFrame: "device-preview:showDeviceFrame",
} as const;

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/**
 * Normalize user input into a valid http(s) URL string, or null if invalid.
 */
export function normalizeUrl(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  let candidate = trimmed;
  if (!/^https?:\/\//i.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    if (!parsed.hostname.includes(".")) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function getViewportSize(
  device: Device,
  orientation: Orientation
): { width: number; height: number } {
  if (orientation === "landscape") {
    return {
      width: device.viewport.height,
      height: device.viewport.width,
    };
  }
  return {
    width: device.viewport.width,
    height: device.viewport.height,
  };
}

export function clampScale(scale: number): number {
  return Math.min(1.5, Math.max(0.25, Math.round(scale * 100) / 100));
}

export function calculateFitScale(
  viewportWidth: number,
  viewportHeight: number,
  containerWidth: number,
  containerHeight: number,
  padding = 48
): number {
  const availableWidth = Math.max(containerWidth - padding, 1);
  const availableHeight = Math.max(containerHeight - padding, 1);
  const scale = Math.min(
    availableWidth / viewportWidth,
    availableHeight / viewportHeight
  );
  return clampScale(scale);
}

export type PersistedPreviewState = {
  url: string;
  deviceId: string;
  scale: number;
  scaleMode: "fit" | "manual";
  orientation: Orientation;
  osDisplayMode?: import("@/types/device").OsDisplayMode;
  showDeviceFrame?: boolean;
};

export function loadPersistedState(): Partial<PersistedPreviewState> {
  if (typeof window === "undefined") return {};

  try {
    const url = localStorage.getItem(STORAGE_KEYS.url) ?? undefined;
    const deviceId = localStorage.getItem(STORAGE_KEYS.deviceId) ?? undefined;
    const scaleRaw = localStorage.getItem(STORAGE_KEYS.scale);
    const scaleMode = localStorage.getItem(STORAGE_KEYS.scaleMode) as
      | "fit"
      | "manual"
      | null;
    const orientation = localStorage.getItem(STORAGE_KEYS.orientation) as
      | Orientation
      | null;
    const osDisplayMode = localStorage.getItem(
      STORAGE_KEYS.osDisplayMode
    ) as PersistedPreviewState["osDisplayMode"] | null;
    const showFrameRaw = localStorage.getItem(STORAGE_KEYS.showDeviceFrame);

    const scale = scaleRaw ? Number(scaleRaw) : undefined;

    return {
      ...(url ? { url } : {}),
      ...(deviceId ? { deviceId } : {}),
      ...(typeof scale === "number" && !Number.isNaN(scale)
        ? { scale: clampScale(scale) }
        : {}),
      ...(scaleMode === "fit" || scaleMode === "manual" ? { scaleMode } : {}),
      ...(orientation === "portrait" || orientation === "landscape"
        ? { orientation }
        : {}),
      ...(osDisplayMode === "status-browser" ||
      osDisplayMode === "status-only" ||
      osDisplayMode === "clean"
        ? { osDisplayMode }
        : {}),
      ...(showFrameRaw === "0" || showFrameRaw === "1"
        ? { showDeviceFrame: showFrameRaw === "1" }
        : {}),
    };
  } catch {
    return {};
  }
}

export function persistPreviewState(state: PersistedPreviewState): void {
  if (typeof window === "undefined") return;

  try {
    localStorage.setItem(STORAGE_KEYS.url, state.url);
    localStorage.setItem(STORAGE_KEYS.deviceId, state.deviceId);
    localStorage.setItem(STORAGE_KEYS.scale, String(state.scale));
    localStorage.setItem(STORAGE_KEYS.scaleMode, state.scaleMode);
    localStorage.setItem(STORAGE_KEYS.orientation, state.orientation);
    if (state.osDisplayMode) {
      localStorage.setItem(STORAGE_KEYS.osDisplayMode, state.osDisplayMode);
    }
    if (typeof state.showDeviceFrame === "boolean") {
      localStorage.setItem(
        STORAGE_KEYS.showDeviceFrame,
        state.showDeviceFrame ? "1" : "0"
      );
    }
  } catch {
    // Ignore quota / private mode failures
  }
}
