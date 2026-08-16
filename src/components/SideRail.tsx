"use client";

import {
  Camera,
  HelpCircle,
  Info,
  Puzzle,
  Settings,
  Share2,
  Smartphone,
  Video,
  ZoomIn,
  X,
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { Device } from "@/types/device";
import { cn } from "@/lib/utils";

type SideRailProps = {
  devices: Device[];
  selectedDeviceId: string;
  onSelectDevice: (id: string) => void;
  onZoomCycle: () => void;
  onOpenInfo: () => void;
  onOpenDisplay: () => void;
  scalePercent: number;
};

const GENERATION_ORDER = [17, 16, 15, 14];

export function SideRail({
  devices,
  selectedDeviceId,
  onSelectDevice,
  onZoomCycle,
  onOpenInfo,
  onOpenDisplay,
  scalePercent,
}: SideRailProps) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!pickerOpen) return;
    const onPointer = (event: MouseEvent) => {
      if (!panelRef.current?.contains(event.target as Node)) {
        setPickerOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPickerOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [pickerOpen]);

  return (
    <aside className="pointer-events-none absolute inset-y-0 right-0 z-40 flex w-[72px] flex-col items-center py-5 pr-3 sm:w-20 sm:pr-4">
      <div className="pointer-events-auto relative" ref={panelRef}>
        <button
          type="button"
          aria-expanded={pickerOpen}
          aria-controls={panelId}
          onClick={() => setPickerOpen((open) => !open)}
          className={cn(
            "relative flex h-11 w-11 items-center justify-center rounded-full bg-white text-zinc-700 shadow-[0_2px_12px_rgba(0,0,0,0.12)] ring-1 ring-zinc-200/80",
            "hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
            "sm:h-auto sm:w-auto sm:gap-2 sm:rounded-full sm:px-3 sm:py-2.5 sm:text-xs sm:font-medium"
          )}
        >
          <Smartphone className="h-4 w-4 shrink-0" aria-hidden />
          <span className="hidden max-w-[7.5rem] truncate sm:inline">
            Change device
          </span>
          <span className="absolute -right-1 -top-1 rounded bg-[#1a73e8] px-1 py-px text-[9px] font-bold uppercase leading-none text-white sm:-right-2 sm:-top-2">
            New
          </span>
        </button>

        {pickerOpen ? (
          <div
            id={panelId}
            role="listbox"
            aria-label="Select device"
            className="absolute right-0 top-full z-50 mt-3 w-[min(18rem,calc(100vw-2rem))] overflow-hidden rounded-2xl bg-white shadow-[0_16px_48px_rgba(0,0,0,0.16)] ring-1 ring-zinc-200"
          >
            <div className="flex items-center justify-between border-b border-zinc-100 px-4 py-3">
              <p className="text-sm font-semibold text-zinc-900">Devices</p>
              <button
                type="button"
                aria-label="Close device list"
                onClick={() => setPickerOpen(false)}
                className="rounded-full p-1 text-zinc-500 hover:bg-zinc-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-[min(28rem,65vh)] overflow-auto p-2">
              {GENERATION_ORDER.map((generation) => {
                const group = devices.filter((d) => d.generation === generation);
                if (!group.length) return null;
                return (
                  <div key={generation} className="mb-2">
                    <p className="px-2 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                      iPhone {generation}
                    </p>
                    {group.map((device) => {
                      const selected = device.id === selectedDeviceId;
                      return (
                        <button
                          key={device.id}
                          type="button"
                          role="option"
                          aria-selected={selected}
                          onClick={() => {
                            onSelectDevice(device.id);
                            setPickerOpen(false);
                          }}
                          className={cn(
                            "flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition",
                            selected
                              ? "bg-blue-50 text-blue-700"
                              : "text-zinc-800 hover:bg-zinc-50"
                          )}
                        >
                          <span
                            className="h-8 w-5 shrink-0 rounded-[6px] ring-1 ring-black/10"
                            style={{ background: device.frameColor }}
                            aria-hidden
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium">
                              {device.name}
                            </span>
                            <span className="block text-[11px] text-zinc-500">
                              {device.viewport.width} × {device.viewport.height} ·{" "}
                              {device.frame.type === "dynamic-island"
                                ? "Island"
                                : "Notch"}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>

      <div className="pointer-events-auto mt-4 flex flex-col items-center gap-3">
        <RailIcon label="Device info" onClick={onOpenInfo}>
          <Info className="h-4 w-4" />
        </RailIcon>
        <RailIcon label={`Zoom (${scalePercent}%)`} onClick={onZoomCycle}>
          <ZoomIn className="h-4 w-4" />
        </RailIcon>
        <RailIcon label="Screenshot (coming soon)" disabled>
          <Camera className="h-4 w-4" />
        </RailIcon>
        <RailIcon label="Record (coming soon)" disabled>
          <Video className="h-4 w-4" />
        </RailIcon>
      </div>

      <div className="pointer-events-auto mt-auto flex flex-col items-center gap-3 pb-1">
        <RailIcon label="Extensions (coming soon)" disabled muted>
          <Puzzle className="h-4 w-4" />
        </RailIcon>
        <RailIcon label="Share (coming soon)" disabled muted>
          <Share2 className="h-4 w-4" />
        </RailIcon>
        <RailIcon label="Help (coming soon)" disabled muted>
          <HelpCircle className="h-4 w-4" />
        </RailIcon>
        <RailIcon label="Global Display settings" onClick={onOpenDisplay}>
          <Settings className="h-4 w-4" />
        </RailIcon>
      </div>
    </aside>
  );
}

function RailIcon({
  label,
  onClick,
  disabled,
  muted,
  children,
}: {
  label: string;
  onClick?: () => void;
  disabled?: boolean;
  muted?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-[0_2px_10px_rgba(0,0,0,0.08)] ring-1 ring-zinc-200/70 transition",
        "hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
        muted ? "text-zinc-400" : "text-zinc-600",
        disabled && "cursor-not-allowed opacity-55"
      )}
    >
      {children}
    </button>
  );
}
