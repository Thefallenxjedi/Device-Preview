import type { DeviceDefinition } from "@/types/device";

export type HardwareButton = {
  width: number;
  height: number;
  /** Offset from the top of the outer chassis (px). */
  top: number;
};

export type FrameButtons = {
  left: {
    action: HardwareButton;
    volumeUp: HardwareButton;
    volumeDown: HardwareButton;
  };
  right: {
    side: HardwareButton;
  };
};

/**
 * Side-button layout scaled to viewport height (visual calibration, not CAD).
 * Base reference: ~852pt Pro height.
 */
export function makeFrameButtons(viewportHeight: number): FrameButtons {
  const s = viewportHeight / 852;
  return {
    left: {
      action: {
        width: 3.25,
        height: Math.round(26 * s),
        top: Math.round(112 * s),
      },
      volumeUp: {
        width: 3.25,
        height: Math.round(48 * s),
        top: Math.round(162 * s),
      },
      volumeDown: {
        width: 3.25,
        height: Math.round(48 * s),
        top: Math.round(222 * s),
      },
    },
    right: {
      side: {
        width: 3.25,
        height: Math.round(78 * s),
        top: Math.round(188 * s),
      },
    },
  };
}

/** Thin metal + black screen border; keeps website viewport size unchanged. */
export function withRealisticFrame(
  device: DeviceDefinition
): DeviceDefinition {
  const metal = 5;
  const screenBorder = 2.5;
  const screenRadius = device.frame.cornerRadius;

  return {
    ...device,
    frame: {
      ...device.frame,
      bezel: metal,
      screenBorder,
      cornerRadius: screenRadius,
      outerRadius: screenRadius + metal + screenBorder,
      buttons: makeFrameButtons(device.viewport.height),
    },
  };
}
