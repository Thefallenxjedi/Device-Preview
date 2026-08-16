"use client";

import type { Device, Orientation, OsDisplayMode } from "@/types/device";
import { cn } from "@/lib/utils";
import { StatusBar } from "@/components/status/StatusBar";
import { DeviceCutout } from "@/components/status/DeviceCutout";
import { SafariBrowserChrome } from "@/components/status/SafariBrowserChrome";
import { HomeIndicator } from "@/components/status/HomeIndicator";

type DeviceFrameProps = {
  device: Device;
  width: number;
  height: number;
  scale: number;
  orientation: Orientation;
  children: React.ReactNode;
  className?: string;
  previewUrl?: string | null;
  onReload?: () => void;
  osDisplayMode?: OsDisplayMode;
  showDeviceFrame?: boolean;
};

/** Top status / safe-area height for this orientation. */
export function topChromeInset(device: Device, orientation: Orientation): number {
  const safe =
    orientation === "landscape"
      ? device.safeArea.landscape
      : device.safeArea.portrait;
  if (orientation === "landscape") {
    return Math.max(safe.top || 0, 22);
  }
  return safe.top;
}

export function bottomChromeInset(
  device: Device,
  orientation: Orientation
): number {
  const safe =
    orientation === "landscape"
      ? device.safeArea.landscape
      : device.safeArea.portrait;
  return safe.bottom;
}

/**
 * Visual phone chassis around an exact CSS viewport (width × height).
 * Layered metal → black screen border → website. Side buttons from device config.
 */
export function DeviceFrame({
  device,
  width,
  height,
  scale,
  orientation,
  children,
  className,
  previewUrl = null,
  onReload,
  osDisplayMode = "status-browser",
  showDeviceFrame = true,
}: DeviceFrameProps) {
  const landscape = orientation === "landscape";
  const { frame } = device;
  const metal = showDeviceFrame ? frame.bezel : 0;
  const screenBorder = showDeviceFrame ? frame.screenBorder ?? 2.5 : 0;
  const rim = metal + screenBorder;
  const outerW = width + rim * 2;
  const outerH = height + rim * 2;
  const screenRadius = frame.cornerRadius;
  const outerRadius =
    frame.outerRadius ?? screenRadius + rim;
  const topInset = topChromeInset(device, orientation);
  const bottomInset = bottomChromeInset(device, orientation);
  const buttons = frame.buttons;

  const showStatus =
    osDisplayMode === "status-browser" || osDisplayMode === "status-only";
  const showBrowser = osDisplayMode === "status-browser" && !landscape;
  const showCutout =
    Boolean(frame.cutout) && (showStatus || osDisplayMode === "clean");
  const showHomeOnly =
    !showBrowser &&
    (osDisplayMode === "status-only" || osDisplayMode === "clean");

  const screen = (
    <div
      className={cn(
        "dp-screen",
        showStatus ? "dp-screen-reserved" : "dp-screen-clean",
        !showDeviceFrame && "dp-screen-naked"
      )}
    >
      {showStatus ? (
        <div
          className={cn(
            "dp-status-band",
            device.statusBar.theme === "light" ? "band-dark" : "band-light"
          )}
          style={{
            height: topInset,
            background:
              device.statusBar.theme === "light" ? "#000000" : "#ffffff",
          }}
        >
          <StatusBar device={device} orientation={orientation} />
          {showCutout ? <DeviceCutout device={device} /> : null}
        </div>
      ) : showCutout ? (
        <div className="dp-status-overlay" style={{ height: topInset }}>
          <DeviceCutout device={device} />
        </div>
      ) : null}

      <div className="dp-screen-content">{children}</div>

      {showBrowser ? (
        <SafariBrowserChrome
          device={device}
          url={previewUrl}
          onReload={onReload}
          className="dp-safari-flow"
        />
      ) : showHomeOnly ? (
        <div
          className="dp-home-band"
          style={{ height: Math.max(bottomInset, 20) }}
        >
          <HomeIndicator device={device} />
        </div>
      ) : null}
    </div>
  );

  const cssVars = {
    ["--dp-frame-color" as string]: device.frameColor,
    ["--dp-screen-w" as string]: `${width}px`,
    ["--dp-screen-h" as string]: `${height}px`,
    ["--dp-metal" as string]: `${metal}px`,
    ["--dp-screen-border" as string]: `${screenBorder}px`,
    ["--dp-bezel" as string]: `${rim}px`,
    ["--dp-corner" as string]: `${screenRadius}px`,
    ["--dp-outer-radius" as string]: `${outerRadius}px`,
    ["--dp-top-inset" as string]: `${topInset}px`,
    ["--dp-bottom-inset" as string]: `${bottomInset}px`,
  } as React.CSSProperties;

  if (!showDeviceFrame) {
    return (
      <div
        className={cn("relative", className)}
        style={{
          width: outerW * scale,
          height: outerH * scale,
        }}
        data-device-id={device.id}
      >
        <div
          className="origin-top-left"
          style={{
            width: outerW,
            height: outerH,
            transform: `scale(${scale})${landscape ? " rotate(90deg)" : ""}`,
            transformOrigin: landscape ? "center center" : "top left",
          }}
        >
          <div
            className="dp-phone dp-phone-naked"
            style={{
              width: outerW,
              height: outerH,
              borderRadius: screenRadius,
              ...cssVars,
            }}
          >
            {screen}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn("relative", className)}
      style={{
        width: outerW * scale,
        height: outerH * scale,
      }}
      data-device-id={device.id}
    >
      <div
        className="origin-top-left"
        style={{
          width: outerW,
          height: outerH,
          transform: `scale(${scale})${landscape ? " rotate(90deg)" : ""}`,
          transformOrigin: landscape ? "center center" : "top left",
        }}
      >
          <div
            className="dp-phone"
          style={{
            width: outerW,
            height: outerH,
            borderRadius: outerRadius,
            ...cssVars,
          }}
        >
          {buttons ? (
            <>
              <span
                className="dp-btn dp-btn-silent"
                style={{
                  width: buttons.left.action.width,
                  height: buttons.left.action.height,
                  top: buttons.left.action.top,
                }}
                aria-hidden
              />
              <span
                className="dp-btn dp-btn-vol-up"
                style={{
                  width: buttons.left.volumeUp.width,
                  height: buttons.left.volumeUp.height,
                  top: buttons.left.volumeUp.top,
                }}
                aria-hidden
              />
              <span
                className="dp-btn dp-btn-vol-down"
                style={{
                  width: buttons.left.volumeDown.width,
                  height: buttons.left.volumeDown.height,
                  top: buttons.left.volumeDown.top,
                }}
                aria-hidden
              />
              <span
                className="dp-btn dp-btn-power"
                style={{
                  width: buttons.right.side.width,
                  height: buttons.right.side.height,
                  top: buttons.right.side.top,
                }}
                aria-hidden
              />
            </>
          ) : null}

          <div className="dp-screen-well">{screen}</div>
        </div>
      </div>
    </div>
  );
}
