export type DeviceFrameType = "notch" | "dynamic-island";

export type Orientation = "portrait" | "landscape";

export type PreviewScaleMode = "fit" | "manual";

/**
 * OS Display modes (Global Display settings):
 * - status-browser: status bar + Safari address/toolbar
 * - status-only: status bar, no browser chrome
 * - clean: neither (full-bleed website)
 */
export type OsDisplayMode = "status-browser" | "status-only" | "clean";

export type DevicePlatform = "iOS";

/** light = white glyphs; dark = black glyphs (readable on light sites). */
export type StatusBarTheme = "light" | "dark";

export type StatusBarConfig = {
  /** Keep generic for future Android status chrome. */
  platform: "ios" | "android";
  theme: StatusBarTheme;
  /** Matches portrait top safe-area for iOS. */
  height: number;
  time: {
    position: "left" | "right";
  };
  icons: {
    position: "left" | "right";
    gap: number;
  };
  battery: {
    /** 0–100 simulated charge. Not the host device battery. */
    level: number;
    showPercent: boolean;
  };
  signal: {
    /** 0–4 bars. */
    strength: number;
  };
  wifi: {
    /** 0–3 arcs. */
    strength: number;
  };
};

/**
 * Device catalog entry.
 *
 * viewport → CSS points for emulation
 * display/physical → Apple tech specs
 * frame.* → visual mockup geometry (not Apple-certified CAD)
 * statusBar → chrome overlay config (not part of the website)
 */
export type Device = {
  id: string;
  name: string;
  generation: number;
  brand: "Apple";
  platform: DevicePlatform;

  viewport: {
    width: number;
    height: number;
  };

  display: {
    widthPx: number;
    heightPx: number;
    diagonalInches: number;
    ppi: number;
    dpr: number;
  };

  physical: {
    widthMm: number;
    heightMm: number;
    depthMm: number;
  };

  frame: {
    type: DeviceFrameType;
    /** Screen / display corner radius (CSS px). */
    cornerRadius: number;
    /** Outer chassis corner radius. Defaults to cornerRadius + bezel + screenBorder. */
    outerRadius?: number;
    /** Metallic outer rim thickness (CSS px). */
    bezel: number;
    /** Thin black border between metal and pixels (CSS px). */
    screenBorder?: number;
    cutout?: {
      width: number;
      height: number;
      top: number;
      radius: number;
    };
    homeIndicator: {
      width: number;
      height: number;
      bottom: number;
    };
    buttons?: {
      left: {
        action: { width: number; height: number; top: number };
        volumeUp: { width: number; height: number; top: number };
        volumeDown: { width: number; height: number; top: number };
      };
      right: {
        side: { width: number; height: number; top: number };
      };
    };
  };

  safeArea: {
    portrait: { top: number; right: number; bottom: number; left: number };
    landscape: { top: number; right: number; bottom: number; left: number };
  };

  statusBar: StatusBarConfig;

  frameColor: string;
};

/** Catalog entry before statusBar defaults are attached. */
export type DeviceDefinition = Omit<Device, "statusBar">;
