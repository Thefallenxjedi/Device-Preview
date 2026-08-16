"use client";

import {
  ChevronDown,
  ExternalLink,
  Maximize2,
  Minus,
  Plus,
  RefreshCw,
  RotateCw,
  Smartphone,
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { Device, Orientation, PreviewScaleMode } from "@/types/device";
import { cn } from "@/lib/utils";

type PreviewToolbarProps = {
  devices: Device[];
  device: Device;
  width: number;
  height: number;
  scale: number;
  scaleMode: PreviewScaleMode;
  orientation: Orientation;
  urlValue: string;
  urlError?: string | null;
  hasUrl: boolean;
  onUrlChange: (value: string) => void;
  onUrlSubmit: () => void;
  onDeviceSelect: (deviceId: string) => void;
  onReload: () => void;
  onRotate: () => void;
  onOpenExternal: () => void;
  onScaleChange: (scale: number) => void;
  onFit: () => void;
};

const GENERATION_ORDER = [17, 16, 15, 14];

export function PreviewToolbar({
  devices,
  device,
  width,
  height,
  scale,
  scaleMode,
  orientation,
  urlValue,
  urlError,
  hasUrl,
  onUrlChange,
  onUrlSubmit,
  onDeviceSelect,
  onReload,
  onRotate,
  onOpenExternal,
  onScaleChange,
  onFit,
}: PreviewToolbarProps) {
  const scalePercent = Math.round(scale * 100);
  const [deviceMenuOpen, setDeviceMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!deviceMenuOpen) return;
    const onPointer = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setDeviceMenuOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDeviceMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [deviceMenuOpen]);

  return (
    <div className="border-b border-[#3c4043] bg-[#202124] text-[#e8eaed]">
      {/* Row 1 — Chrome-style device controls */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#3c4043] px-3 py-2">
        <div className="flex items-center gap-1.5 text-[#9aa0a6]">
          <Smartphone className="h-4 w-4" aria-hidden />
          <span className="text-xs font-medium uppercase tracking-wide">
            Device
          </span>
        </div>

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            aria-haspopup="listbox"
            aria-expanded={deviceMenuOpen}
            aria-controls={menuId}
            onClick={() => setDeviceMenuOpen((open) => !open)}
            className={cn(
              "inline-flex h-7 min-w-[10rem] items-center justify-between gap-2 rounded border border-[#5f6368] bg-[#292a2d] px-2 text-xs text-[#e8eaed]",
              "hover:bg-[#3c4043] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#8ab4f8]"
            )}
          >
            <span className="truncate">{device.name}</span>
            <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden />
          </button>

          {deviceMenuOpen ? (
            <div
              id={menuId}
              role="listbox"
              aria-label="Select device"
              className="absolute left-0 top-full z-50 mt-1 max-h-80 w-64 overflow-auto rounded border border-[#5f6368] bg-[#292a2d] py-1 shadow-xl"
            >
              {GENERATION_ORDER.map((generation) => {
                const group = devices.filter((d) => d.generation === generation);
                if (!group.length) return null;
                return (
                  <div key={generation}>
                    <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#9aa0a6]">
                      iPhone {generation}
                    </div>
                    {group.map((item) => {
                      const selected = item.id === device.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="option"
                          aria-selected={selected}
                          onClick={() => {
                            onDeviceSelect(item.id);
                            setDeviceMenuOpen(false);
                          }}
                          className={cn(
                            "flex w-full flex-col px-3 py-1.5 text-left text-xs",
                            selected
                              ? "bg-[#8ab4f8]/15 text-[#8ab4f8]"
                              : "text-[#e8eaed] hover:bg-[#3c4043]"
                          )}
                        >
                          <span className="font-medium">{item.name}</span>
                          <span className="text-[10px] text-[#9aa0a6]">
                            {item.viewport.width} × {item.viewport.height} ·{" "}
                            {item.frame.type === "dynamic-island"
                              ? "Island"
                              : "Notch"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          ) : null}
        </div>

        <div className="flex items-center gap-1 font-mono text-xs text-[#e8eaed]">
          <span className="rounded border border-[#5f6368] bg-[#292a2d] px-2 py-1">
            {width}
          </span>
          <span className="text-[#9aa0a6]">×</span>
          <span className="rounded border border-[#5f6368] bg-[#292a2d] px-2 py-1">
            {height}
          </span>
        </div>

        <span className="hidden text-xs text-[#9aa0a6] sm:inline">
          {orientation === "landscape" ? "Landscape" : "Portrait"}
          {scaleMode === "fit" ? " · Fit" : ""}
        </span>

        <div className="ml-auto flex flex-wrap items-center gap-1">
          <IconBtn label="Zoom out" onClick={() => onScaleChange(scale - 0.05)}>
            <Minus className="h-3.5 w-3.5" />
          </IconBtn>
          <span className="min-w-[2.75rem] text-center font-mono text-xs tabular-nums">
            {scalePercent}%
          </span>
          <IconBtn label="Zoom in" onClick={() => onScaleChange(scale + 0.05)}>
            <Plus className="h-3.5 w-3.5" />
          </IconBtn>
          <IconBtn label="Fit to window" onClick={onFit}>
            <Maximize2 className="h-3.5 w-3.5" />
          </IconBtn>
          <IconBtn
            label={
              orientation === "portrait"
                ? "Rotate to landscape"
                : "Rotate to portrait"
            }
            onClick={onRotate}
          >
            <RotateCw className="h-3.5 w-3.5" />
          </IconBtn>
        </div>
      </div>

      {/* Row 2 — address bar (current page → preview) */}
      <form
        className="flex items-center gap-2 px-3 py-2"
        onSubmit={(event) => {
          event.preventDefault();
          onUrlSubmit();
        }}
      >
        <IconBtn
          label="Reload"
          onClick={onReload}
          disabled={!hasUrl}
          type="button"
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </IconBtn>

        <div className="relative min-w-0 flex-1">
          <label htmlFor="chrome-url" className="sr-only">
            Website URL
          </label>
          <input
            id="chrome-url"
            type="text"
            inputMode="url"
            autoComplete="url"
            spellCheck={false}
            placeholder="Enter a website URL and press Enter…"
            value={urlValue}
            onChange={(event) => onUrlChange(event.target.value)}
            aria-invalid={Boolean(urlError)}
            className={cn(
              "h-8 w-full rounded-full border bg-[#292a2d] px-4 text-sm text-[#e8eaed] outline-none",
              "placeholder:text-[#9aa0a6]",
              "focus-visible:border-[#8ab4f8] focus-visible:ring-1 focus-visible:ring-[#8ab4f8]",
              urlError ? "border-[#f28b82]" : "border-[#5f6368]"
            )}
          />
        </div>

        <button
          type="submit"
          className="h-8 shrink-0 rounded-full bg-[#8ab4f8] px-4 text-xs font-medium text-[#202124] hover:bg-[#aecbfa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8ab4f8]"
        >
          Preview
        </button>

        <IconBtn
          label="Open in new tab"
          onClick={onOpenExternal}
          disabled={!hasUrl}
          type="button"
        >
          <ExternalLink className="h-3.5 w-3.5" />
        </IconBtn>
      </form>

      {urlError ? (
        <p role="alert" className="px-3 pb-2 text-xs text-[#f28b82]">
          {urlError}
        </p>
      ) : null}
    </div>
  );
}

function IconBtn({
  label,
  onClick,
  disabled,
  children,
  type = "button",
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "inline-flex h-7 w-7 items-center justify-center rounded text-[#e8eaed]",
        "hover:bg-[#3c4043] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#8ab4f8]",
        disabled && "cursor-not-allowed opacity-40"
      )}
    >
      {children}
    </button>
  );
}
