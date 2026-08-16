"use client";

import { ExternalLink, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Device, Orientation, OsDisplayMode } from "@/types/device";
import { DeviceFrame } from "@/components/DeviceFrame";
import { cn } from "@/lib/utils";

type DevicePreviewProps = {
  device: Device;
  width: number;
  height: number;
  scale: number;
  orientation: Orientation;
  previewUrl: string | null;
  iframeKey: number;
  onEmbedBlocked: () => void;
  osDisplayMode?: OsDisplayMode;
  showDeviceFrame?: boolean;
};

export function DevicePreview({
  device,
  width,
  height,
  scale,
  orientation,
  previewUrl,
  iframeKey,
  onEmbedBlocked,
  osDisplayMode = "status-browser",
  showDeviceFrame = true,
}: DevicePreviewProps) {
  const [loading, setLoading] = useState(false);
  const [embedBlocked, setEmbedBlocked] = useState(false);
  const loadTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    let cancelled = false;

    async function run() {
      setEmbedBlocked(false);
      if (!previewUrl) {
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const res = await fetch(
          `/api/frame-check?url=${encodeURIComponent(previewUrl)}`
        );
        const data = (await res.json()) as { embeddable?: boolean };
        if (cancelled) return;
        if (data.embeddable === false) {
          setEmbedBlocked(true);
          setLoading(false);
          onEmbedBlocked();
          return;
        }
      } catch {
        // fall through to iframe attempt
      }

      if (cancelled) return;
      if (loadTimerRef.current) clearTimeout(loadTimerRef.current);
      loadTimerRef.current = setTimeout(() => {
        if (!cancelled) setLoading(false);
      }, 8000);
    }

    void run();
    return () => {
      cancelled = true;
      if (loadTimerRef.current) clearTimeout(loadTimerRef.current);
    };
    // onEmbedBlocked is a notification callback; intentionally omit from deps
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewUrl, iframeKey]);

  const handleLoad = () => {
    setLoading(false);
    if (loadTimerRef.current) clearTimeout(loadTimerRef.current);
  };

  return (
    <DeviceFrame
      device={device}
      width={width}
      height={height}
      scale={scale}
      orientation={orientation}
      previewUrl={previewUrl}
      onReload={() => {
        const frame = iframeRef.current;
        if (!frame) return;
        try {
          frame.contentWindow?.location.reload();
        } catch {
          frame.src = frame.src;
        }
      }}
      osDisplayMode={osDisplayMode}
      showDeviceFrame={showDeviceFrame}
    >
      <div className="relative h-full w-full bg-white">
        {!previewUrl ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-zinc-50 px-6 text-center">
            <p className="text-sm font-medium text-zinc-700">
              Enter a URL above to preview
            </p>
            <p className="max-w-[13rem] text-xs text-zinc-500">
              Pick a device on the right, then load the page you want to test.
            </p>
          </div>
        ) : (
          <>
            {loading && !embedBlocked ? (
              <div
                className="absolute inset-0 z-10 flex items-center justify-center bg-white/85"
                aria-live="polite"
              >
                <Loader2 className="h-6 w-6 animate-spin text-zinc-400" />
                <span className="sr-only">Loading preview</span>
              </div>
            ) : null}

            {embedBlocked ? (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-zinc-50 px-5 text-center">
                <p className="text-sm font-semibold text-zinc-800">
                  Preview blocked
                </p>
                <p className="text-sm text-zinc-700">
                  This website cannot be embedded in a preview frame.
                </p>
                <p className="max-w-[16rem] text-xs text-zinc-500">
                  Sites like X (Twitter), Google, and Facebook block this on
                  purpose. Use Open in New Tab, or try a site that allows
                  embedding (e.g. example.com).
                </p>
                <a
                  href={previewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-3 py-2 text-xs font-medium text-white",
                    "hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  )}
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                  Open in New Tab
                </a>
              </div>
            ) : (
              <iframe
                key={iframeKey}
                ref={iframeRef}
                title={`Preview of ${previewUrl} on ${device.name}`}
                src={previewUrl}
                width={width}
                height={height}
                onLoad={handleLoad}
                onError={() => {
                  setLoading(false);
                  setEmbedBlocked(true);
                  onEmbedBlocked();
                }}
                className="block border-0 bg-white"
                style={{ width, height }}
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-presentation"
                referrerPolicy="no-referrer-when-downgrade"
              />
            )}
          </>
        )}
      </div>
    </DeviceFrame>
  );
}
