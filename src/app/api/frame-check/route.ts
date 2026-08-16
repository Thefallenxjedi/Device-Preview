import { NextResponse } from "next/server";

const KNOWN_BLOCKED_HOSTS = [
  "x.com",
  "twitter.com",
  "facebook.com",
  "instagram.com",
  "linkedin.com",
  "google.com",
  "youtube.com",
  "accounts.google.com",
  "github.com",
  "reddit.com",
];

function hostnameOf(url: string): string {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return "";
  }
}

function isKnownBlockedHost(url: string): boolean {
  const host = hostnameOf(url);
  if (!host) return false;
  return KNOWN_BLOCKED_HOSTS.some(
    (blocked) =>
      host === blocked ||
      host === `www.${blocked}` ||
      host.endsWith(`.${blocked}`)
  );
}

function isBlockedByFrameHeaders(headers: Headers): boolean {
  const xfo = (headers.get("x-frame-options") || "").toLowerCase();
  if (xfo.includes("deny") || xfo.includes("sameorigin")) return true;

  const csp = headers.get("content-security-policy") || "";
  const match = csp.match(/frame-ancestors\s+([^;]+)/i);
  if (!match) return false;
  const value = match[1].trim().toLowerCase();
  if (!value || value === "'none'" || value === "none") return true;
  if (!value.includes("*")) return true;
  return false;
}

/**
 * Header-only check — does not proxy page content or bypass frame locks.
 */
export async function GET(request: Request) {
  const url = new URL(request.url).searchParams.get("url");
  if (!url) {
    return NextResponse.json({ error: "Missing url" }, { status: 400 });
  }

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return NextResponse.json({ embeddable: false, reason: "invalid" });
    }
  } catch {
    return NextResponse.json({ embeddable: false, reason: "invalid" });
  }

  if (isKnownBlockedHost(url)) {
    return NextResponse.json({ embeddable: false, reason: "known-host" });
  }

  try {
    const response = await fetch(url, {
      method: "GET",
      redirect: "follow",
      headers: { Accept: "text/html" },
      cache: "no-store",
    });

    if (isBlockedByFrameHeaders(response.headers)) {
      return NextResponse.json({ embeddable: false, reason: "headers" });
    }

    return NextResponse.json({ embeddable: true, reason: "ok" });
  } catch {
    return NextResponse.json({ embeddable: true, reason: "unknown" });
  }
}
