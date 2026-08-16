"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DevicePreview } from "@/components/DevicePreview";
import { GlobalDisplayPanel } from "@/components/GlobalDisplayPanel";
import { SideRail } from "@/components/SideRail";
import { UrlBar } from "@/components/UrlBar";
import {
  DEFAULT_DEVICE_ID,
  devices,
  getDeviceById,
} from "@/data/devices";
import type { OsDisplayMode, PreviewScaleMode } from "@/types/device";
import {
  calculateFitScale,
  clampScale,
  getViewportSize,
  loadPersistedState,
  normalizeUrl,
  persistPreviewState,
} from "@/lib/utils";

const ZOOM_STEPS = [0.5, 0.65, 0.75, 0.85, 1, 1.15, 1.25];

export default function HomePage() {
  const [urlInput, setUrlInput] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [urlError, setUrlError] = useState<string | null>(null);
  const [selectedDeviceId, setSelectedDeviceId] = useState(DEFAULT_DEVICE_ID);
  const orientation = "portrait" as const;
  const [scale, setScale] = useState(0.75);
  const [scaleMode, setScaleMode] = useState<PreviewScaleMode>("manual");
  const [iframeKey, setIframeKey] = useState(0);
  const [hydrated, setHydrated] = useState(false);
  const [embedNotice, setEmbedNotice] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [displayOpen, setDisplayOpen] = useState(false);
  const [osDisplayMode, setOsDisplayMode] =
    useState<OsDisplayMode>("status-browser");
  const [showDeviceFrame, setShowDeviceFrame] = useState(true);

  const previewContainerRef = useRef<HTMLDivElement>(null);

  const selectedDevice =
    getDeviceById(selectedDeviceId) ?? getDeviceById(DEFAULT_DEVICE_ID)!;

  const { width, height } = useMemo(
    () => getViewportSize(selectedDevice, orientation),
    [selectedDevice, orientation]
  );

  const frameExtra = showDeviceFrame
    ? (selectedDevice.frame.bezel + (selectedDevice.frame.screenBorder ?? 0)) * 2
    : 0;

  const applyFitScale = useCallback(() => {
    const container = previewContainerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const next = calculateFitScale(
      width + frameExtra,
      height + frameExtra,
      rect.width,
      rect.height,
      80
    );
    setScale(next);
    setScaleMode("fit");
  }, [width, height, frameExtra, showDeviceFrame]);

  useEffect(() => {
    const saved = loadPersistedState();
    if (saved.url) {
      setUrlInput(saved.url);
      setPreviewUrl(saved.url);
    }
    if (saved.deviceId && getDeviceById(saved.deviceId)) {
      setSelectedDeviceId(saved.deviceId);
    }
    if (saved.scaleMode) setScaleMode(saved.scaleMode);
    if (typeof saved.scale === "number") setScale(saved.scale);
    if (saved.osDisplayMode) setOsDisplayMode(saved.osDisplayMode);
    if (typeof saved.showDeviceFrame === "boolean") {
      setShowDeviceFrame(saved.showDeviceFrame);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    persistPreviewState({
      url: previewUrl ?? urlInput,
      deviceId: selectedDeviceId,
      scale,
      scaleMode,
      orientation,
      osDisplayMode,
      showDeviceFrame,
    });
  }, [
    hydrated,
    previewUrl,
    urlInput,
    selectedDeviceId,
    scale,
    scaleMode,
    orientation,
    osDisplayMode,
    showDeviceFrame,
  ]);

  useEffect(() => {
    if (!hydrated || scaleMode !== "fit") return;
    applyFitScale();
    const container = previewContainerRef.current;
    if (!container || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => applyFitScale());
    observer.observe(container);
    return () => observer.disconnect();
  }, [hydrated, scaleMode, applyFitScale, width, height]);

  const handlePreviewSubmit = () => {
    setEmbedNotice(false);
    const normalized = normalizeUrl(urlInput);
    if (!urlInput.trim()) {
      setUrlError("Enter a website URL to preview.");
      return;
    }
    if (!normalized) {
      setUrlError("Enter a valid HTTP or HTTPS URL.");
      return;
    }
    setUrlError(null);
    setUrlInput(normalized);
    setPreviewUrl(normalized);
    setIframeKey((key) => key + 1);
  };

  const handleZoomCycle = () => {
    setScaleMode("manual");
    const current = Math.round(scale * 100) / 100;
    const idx = ZOOM_STEPS.findIndex((step) => step > current + 0.01);
    setScale(clampScale(idx === -1 ? ZOOM_STEPS[0] : ZOOM_STEPS[idx]));
  };

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[#f7f7f8]">
      <UrlBar
        value={urlInput}
        error={urlError}
        hasUrl={Boolean(previewUrl)}
        deviceLabel={selectedDevice.name}
        sizeLabel={`${width} × ${height}`}
        onChange={(value) => {
          setUrlInput(value);
          if (urlError) setUrlError(null);
        }}
        onSubmit={handlePreviewSubmit}
        onReload={() => {
          if (!previewUrl) return;
          setEmbedNotice(false);
          setIframeKey((key) => key + 1);
        }}
        onOpenExternal={() => {
          if (!previewUrl) return;
          window.open(previewUrl, "_blank", "noopener,noreferrer");
        }}
      />

      {embedNotice ? (
        <div
          role="status"
          className="shrink-0 border-b border-amber-200 bg-amber-50 px-4 py-2 pr-24 text-sm text-amber-900"
        >
          This website cannot be embedded in a preview frame.{" "}
          <button
            type="button"
            className="font-medium underline underline-offset-2"
            onClick={() => {
              if (previewUrl) {
                window.open(previewUrl, "_blank", "noopener,noreferrer");
              }
            }}
          >
            Open in New Tab
          </button>
        </div>
      ) : null}

      <div className="relative min-h-0 flex-1">
        <div
          ref={previewContainerRef}
          className="absolute inset-0 flex items-center justify-center overflow-auto p-8 pr-24"
        >
          <DevicePreview
            device={selectedDevice}
            width={width}
            height={height}
            scale={scale}
            orientation={orientation}
            previewUrl={previewUrl}
            iframeKey={iframeKey}
            onEmbedBlocked={() => setEmbedNotice(true)}
            osDisplayMode={osDisplayMode}
            showDeviceFrame={showDeviceFrame}
          />
        </div>

        <SideRail
          devices={devices}
          selectedDeviceId={selectedDevice.id}
          onSelectDevice={(id) => {
            if (getDeviceById(id)) setSelectedDeviceId(id);
          }}
          onZoomCycle={handleZoomCycle}
          onOpenInfo={() => {
            setDisplayOpen(false);
            setInfoOpen(true);
          }}
          onOpenDisplay={() => {
            setInfoOpen(false);
            setDisplayOpen((open) => !open);
          }}
          scalePercent={Math.round(scale * 100)}
        />

        <GlobalDisplayPanel
          open={displayOpen}
          osDisplayMode={osDisplayMode}
          showDeviceFrame={showDeviceFrame}
          onOsDisplayModeChange={setOsDisplayMode}
          onShowDeviceFrameChange={setShowDeviceFrame}
          onClose={() => setDisplayOpen(false)}
        />

        {infoOpen ? (
          <div
            className="absolute bottom-6 right-24 z-50 w-64 rounded-2xl bg-white p-4 shadow-xl ring-1 ring-zinc-200"
            role="dialog"
            aria-label="Device information"
          >
            <p className="text-sm font-semibold text-zinc-900">
              {selectedDevice.name}
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              {selectedDevice.brand} · {selectedDevice.display.diagonalInches}
              &quot; · {selectedDevice.display.dpr}x
            </p>
            <p className="mt-3 font-mono text-xs text-zinc-600">
              {width} × {height} px
            </p>
            <p className="mt-1 text-xs capitalize text-zinc-500">
              Frame: {selectedDevice.frame.type.replace("-", " ")}
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Safe area top {selectedDevice.safeArea.portrait.top} / bottom{" "}
              {selectedDevice.safeArea.portrait.bottom}
            </p>
            <button
              type="button"
              className="mt-3 text-xs font-medium text-blue-600 hover:underline"
              onClick={() => {
                applyFitScale();
                setInfoOpen(false);
              }}
            >
              Fit to screen
            </button>
            <button
              type="button"
              className="ml-3 text-xs text-zinc-500 hover:underline"
              onClick={() => setInfoOpen(false)}
            >
              Close
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
