"use client";

import { Smartphone, X } from "lucide-react";
import type { OsDisplayMode } from "@/types/device";
import { cn } from "@/lib/utils";

type GlobalDisplayPanelProps = {
  open: boolean;
  osDisplayMode: OsDisplayMode;
  showDeviceFrame: boolean;
  onOsDisplayModeChange: (mode: OsDisplayMode) => void;
  onShowDeviceFrameChange: (show: boolean) => void;
  onClose: () => void;
};

const MODES: Array<{
  id: OsDisplayMode;
  label: string;
  description: string;
}> = [
  {
    id: "status-browser",
    label: "Status and browser",
    description: "Status bar and Safari address bar",
  },
  {
    id: "status-only",
    label: "Status only",
    description: "Status bar without browser chrome",
  },
  {
    id: "clean",
    label: "Clean",
    description: "Hide status and browser chrome",
  },
];

export function GlobalDisplayPanel({
  open,
  osDisplayMode,
  showDeviceFrame,
  onOsDisplayModeChange,
  onShowDeviceFrameChange,
  onClose,
}: GlobalDisplayPanelProps) {
  if (!open) return null;

  return (
    <div
      className="absolute bottom-6 right-24 z-50 w-[min(22rem,calc(100vw-6rem))] overflow-hidden rounded-2xl bg-white shadow-[0_16px_48px_rgba(0,0,0,0.16)] ring-1 ring-zinc-200"
      role="dialog"
      aria-label="Global Display"
    >
      <div className="flex items-center justify-between px-5 pb-2 pt-4">
        <h2 className="text-[17px] font-semibold tracking-tight text-zinc-800">
          Global Display
        </h2>
        <button
          type="button"
          aria-label="Close display settings"
          onClick={onClose}
          className="rounded-full p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="px-5 pb-5">
        <p className="mb-3 text-[12px] font-medium text-zinc-400">OS Display</p>

        <div
          className="grid grid-cols-3 gap-2.5"
          role="radiogroup"
          aria-label="OS Display mode"
        >
          {MODES.map((mode) => {
            const selected = osDisplayMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={mode.label}
                title={mode.description}
                onClick={() => onOsDisplayModeChange(mode.id)}
                className={cn(
                  "flex aspect-square items-center justify-center rounded-xl border-2 bg-white p-2 transition",
                  selected
                    ? "border-[#1a73e8] bg-[#e8f0fe]"
                    : "border-zinc-200 hover:border-zinc-300"
                )}
              >
                <OsDisplayIcon mode={mode.id} selected={selected} />
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex items-center gap-3 border-t border-zinc-100 pt-4">
          <Smartphone className="h-4 w-4 shrink-0 text-zinc-500" aria-hidden />
          <span className="flex-1 text-[13px] font-medium text-zinc-700">
            Show device frame
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={showDeviceFrame}
            aria-label="Show device frame"
            onClick={() => onShowDeviceFrameChange(!showDeviceFrame)}
            className={cn(
              "relative h-[26px] w-[46px] shrink-0 rounded-full transition-colors",
              showDeviceFrame ? "bg-[#1a73e8]" : "bg-zinc-300"
            )}
          >
            <span
              className={cn(
                "absolute top-[3px] h-5 w-5 rounded-full bg-white shadow transition-transform",
                showDeviceFrame ? "left-[22px]" : "left-[3px]"
              )}
            />
          </button>
        </div>
      </div>
    </div>
  );
}

function OsDisplayIcon({
  mode,
  selected,
}: {
  mode: OsDisplayMode;
  selected: boolean;
}) {
  const stroke = selected ? "#1a73e8" : "#3f3f46";
  const band = selected ? "#c5d8f8" : "#d4d4d8";

  return (
    <svg
      width="52"
      height="78"
      viewBox="0 0 52 78"
      fill="none"
      aria-hidden
      className="h-[72%] w-auto"
    >
      <rect
        x="8"
        y="4"
        width="36"
        height="70"
        rx="7"
        stroke={stroke}
        strokeWidth="2.2"
      />
      <rect x="12" y="10" width="28" height="58" rx="2.5" fill="#fff" />

      {mode === "status-browser" ? (
        <>
          <rect x="12" y="10" width="28" height="10" fill={band} />
          <rect x="12" y="58" width="28" height="10" fill={band} />
        </>
      ) : null}

      {mode === "status-only" ? (
        <>
          <rect x="12" y="10" width="28" height="9" fill={band} />
          <rect
            x="21"
            y="11.5"
            width="10"
            height="3.2"
            rx="1.6"
            fill={stroke}
          />
        </>
      ) : null}

      {mode === "clean" ? (
        <rect x="21" y="12" width="10" height="3.2" rx="1.6" fill={stroke} />
      ) : null}
    </svg>
  );
}
