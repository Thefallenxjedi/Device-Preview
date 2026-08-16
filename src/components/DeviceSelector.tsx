"use client";

import type { Device } from "@/types/device";
import { cn } from "@/lib/utils";

type DeviceSelectorProps = {
  devices: Device[];
  selectedDeviceId: string;
  onSelect: (deviceId: string) => void;
};

const GENERATION_ORDER = [17, 16, 15, 14];

function shortLabel(name: string): string {
  return name.replace("iPhone ", "");
}

export function DeviceSelector({
  devices,
  selectedDeviceId,
  onSelect,
}: DeviceSelectorProps) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xs font-medium uppercase tracking-wide text-zinc-500">
          Devices
        </h2>
        <p className="mt-1 text-sm text-zinc-500">
          Switch viewports without reloading the app.
        </p>
      </div>

      <div className="hidden space-y-5 md:block">
        {GENERATION_ORDER.map((generation) => {
          const platformDevices = devices.filter(
            (d) => d.generation === generation
          );
          if (platformDevices.length === 0) return null;

          return (
            <section key={generation} aria-labelledby={`gen-${generation}`}>
              <h3
                id={`gen-${generation}`}
                className="mb-2 text-sm font-semibold text-zinc-800"
              >
                iPhone {generation}
              </h3>
              <ul
                className="space-y-1.5"
                role="listbox"
                aria-label={`iPhone ${generation} devices`}
              >
                {platformDevices.map((device) => {
                  const selected = device.id === selectedDeviceId;
                  return (
                    <li key={device.id} role="option" aria-selected={selected}>
                      <button
                        type="button"
                        onClick={() => onSelect(device.id)}
                        className={cn(
                          "flex w-full flex-col rounded-lg border px-3 py-2.5 text-left transition",
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2",
                          selected
                            ? "border-zinc-900 bg-zinc-900 text-white shadow-sm"
                            : "border-zinc-200 bg-white text-zinc-800 hover:border-zinc-300 hover:bg-zinc-50"
                        )}
                      >
                        <span className="text-sm font-medium">{device.name}</span>
                        <span
                          className={cn(
                            "mt-0.5 text-xs",
                            selected ? "text-zinc-300" : "text-zinc-500"
                          )}
                        >
                          {device.viewport.width}×{device.viewport.height} ·{" "}
                          {device.frame.type === "dynamic-island"
                            ? "Island"
                            : "Notch"}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>

      <div className="md:hidden">
        <div
          className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="listbox"
          aria-label="Devices"
        >
          {devices.map((device) => {
            const selected = device.id === selectedDeviceId;
            return (
              <button
                key={device.id}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => onSelect(device.id)}
                className={cn(
                  "shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition",
                  selected
                    ? "border-zinc-900 bg-zinc-900 text-white"
                    : "border-zinc-200 bg-white text-zinc-700"
                )}
              >
                {shortLabel(device.name)}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
