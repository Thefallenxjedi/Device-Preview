/**
 * Hardware frame helpers (visual calibration, not Apple CAD).
 */

export function makeFrameButtons(viewportHeight) {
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

export function withRealisticFrame(device) {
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
