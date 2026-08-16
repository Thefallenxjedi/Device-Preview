"use client";

import { ExternalLink, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

type UrlBarProps = {
  value: string;
  error?: string | null;
  hasUrl: boolean;
  deviceLabel: string;
  sizeLabel: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onReload: () => void;
  onOpenExternal: () => void;
};

export function UrlBar({
  value,
  error,
  hasUrl,
  deviceLabel,
  sizeLabel,
  onChange,
  onSubmit,
  onReload,
  onOpenExternal,
}: UrlBarProps) {
  return (
    <div className="shrink-0 border-b border-zinc-200/80 bg-white/90 backdrop-blur">
      <form
        className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-2.5 pr-20 sm:pr-24"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        <button
          type="button"
          aria-label="Reload preview"
          title="Reload"
          disabled={!hasUrl}
          onClick={onReload}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-40"
        >
          <RefreshCw className="h-4 w-4" />
        </button>

        <div className="min-w-0 flex-1">
          <label htmlFor="preview-url" className="sr-only">
            Website URL
          </label>
          <input
            id="preview-url"
            type="text"
            inputMode="url"
            autoComplete="url"
            spellCheck={false}
            placeholder="Enter a website URL…"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            aria-invalid={Boolean(error)}
            className={cn(
              "h-9 w-full rounded-full border bg-zinc-50 px-4 text-sm text-zinc-900 outline-none transition",
              "placeholder:text-zinc-400",
              "focus-visible:border-blue-500 focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-blue-500/20",
              error ? "border-red-400" : "border-zinc-200"
            )}
          />
        </div>

        <button
          type="submit"
          className="h-9 shrink-0 rounded-full bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          Preview
        </button>

        <button
          type="button"
          aria-label="Open in new tab"
          title="Open in new tab"
          disabled={!hasUrl}
          onClick={onOpenExternal}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-40"
        >
          <ExternalLink className="h-4 w-4" />
        </button>
      </form>

      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 pb-2 pr-20 text-xs text-zinc-500 sm:pr-24">
        <p>
          <span className="font-medium text-zinc-700">{deviceLabel}</span>
          <span className="mx-1.5 text-zinc-300">·</span>
          <span className="font-mono">{sizeLabel}</span>
        </p>
        {error ? (
          <p role="alert" className="text-red-600">
            {error}
          </p>
        ) : (
          <p className="hidden sm:block">Select a device → page opens in preview</p>
        )}
      </div>
    </div>
  );
}
