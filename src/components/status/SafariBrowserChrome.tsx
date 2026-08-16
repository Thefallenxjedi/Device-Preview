"use client";

import type { Device } from "@/types/device";
import { cn } from "@/lib/utils";
import { HomeIndicator } from "@/components/status/HomeIndicator";

type SafariBrowserChromeProps = {
  device: Device;
  url: string | null;
  onReload?: () => void;
  className?: string;
};

function displayHost(url: string | null): string {
  if (!url) return "Search or enter website name";
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/**
 * Visual Safari bottom chrome (omnibox + toolbar). Decorative UI for the
 * phone preview — does not replace the real browser address bar.
 */
export function SafariBrowserChrome({
  device,
  url,
  onReload,
  className,
}: SafariBrowserChromeProps) {
  const host = displayHost(url);
  const hasUrl = Boolean(url);

  return (
    <div className={cn("dp-safari", className)} aria-hidden={!hasUrl}>
      <div className="dp-safari-omnibox">
        <span className="dp-safari-aa" title="Page settings">
          AA
        </span>
        <span className="dp-safari-url">
          {hasUrl ? (
            <>
              <LockIcon />
              <span className="dp-safari-host">{host}</span>
            </>
          ) : (
            <span className="dp-safari-host muted">{host}</span>
          )}
        </span>
        <button
          type="button"
          className="dp-safari-reload"
          aria-label="Reload"
          disabled={!hasUrl || !onReload}
          onClick={onReload}
        >
          <ReloadIcon />
        </button>
      </div>

      <div className="dp-safari-toolbar">
        <ToolbarIcon label="Back">
          <BackIcon />
        </ToolbarIcon>
        <ToolbarIcon label="Forward">
          <ForwardIcon />
        </ToolbarIcon>
        <ToolbarIcon label="Share">
          <ShareIcon />
        </ToolbarIcon>
        <ToolbarIcon label="Bookmarks">
          <BookmarksIcon />
        </ToolbarIcon>
        <ToolbarIcon label="Tabs">
          <TabsIcon />
        </ToolbarIcon>
      </div>

      <HomeIndicator device={device} />
    </div>
  );
}

function ToolbarIcon({
  children,
  label,
}: {
  children: React.ReactNode;
  label: string;
}) {
  return (
    <span className="dp-safari-tool" title={label} aria-hidden>
      {children}
    </span>
  );
}

function LockIcon() {
  return (
    <svg
      className="dp-safari-lock"
      width="9"
      height="11"
      viewBox="0 0 9 11"
      fill="none"
      aria-hidden
    >
      <rect
        x="1"
        y="4.5"
        width="7"
        height="5.5"
        rx="1.2"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M2.6 4.5V3.1a1.9 1.9 0 0 1 3.8 0v1.4"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ReloadIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden>
      <path
        d="M12.2 7.5a4.7 4.7 0 1 1-1.2-3.1"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M11.2 2.4v2.6H8.6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BackIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path
        d="M11.5 3.5 5.5 9l6 5.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ForwardIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path
        d="M6.5 3.5 12.5 9l-6 5.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path
        d="M9 2.5v8.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M5.8 5.2 9 2.2l3.2 3"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4 9.5v4.2c0 .7.5 1.3 1.2 1.3h7.6c.7 0 1.2-.6 1.2-1.3V9.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function BookmarksIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path
        d="M4.2 3.2h9.6v11.2l-4.8-2.6-4.8 2.6V3.2Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TabsIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <rect
        x="5.2"
        y="5.2"
        width="9"
        height="9"
        rx="1.4"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M3.8 12.2V4.6c0-.8.6-1.4 1.4-1.4h7.6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
