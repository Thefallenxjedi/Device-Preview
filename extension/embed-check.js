/**
 * Detect whether a site is likely to refuse iframe embedding.
 * Does NOT bypass security — only improves the error UI.
 */

const KNOWN_BLOCKED_HOSTS = [
  "x.com",
  "twitter.com",
  "www.x.com",
  "www.twitter.com",
  "facebook.com",
  "www.facebook.com",
  "instagram.com",
  "www.instagram.com",
  "linkedin.com",
  "www.linkedin.com",
  "google.com",
  "www.google.com",
  "youtube.com",
  "www.youtube.com",
  "accounts.google.com",
  "github.com",
  "www.github.com",
  "reddit.com",
  "www.reddit.com",
];

export function hostnameOf(url) {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return "";
  }
}

export function isKnownBlockedHost(url) {
  const host = hostnameOf(url);
  if (!host) return false;
  return KNOWN_BLOCKED_HOSTS.some(
    (blocked) => host === blocked || host.endsWith(`.${blocked}`)
  );
}

/**
 * @param {Headers | Record<string, string>} headers
 */
export function isBlockedByFrameHeaders(headers) {
  const get = (name) => {
    if (typeof headers.get === "function") {
      return headers.get(name) || "";
    }
    const key = Object.keys(headers).find(
      (k) => k.toLowerCase() === name.toLowerCase()
    );
    return key ? String(headers[key]) : "";
  };

  const xfo = get("x-frame-options").toLowerCase();
  if (xfo.includes("deny") || xfo.includes("sameorigin")) {
    return true;
  }

  const csp = get("content-security-policy");
  const match = csp.match(/frame-ancestors\s+([^;]+)/i);
  if (!match) return false;

  const value = match[1].trim().toLowerCase();
  if (!value || value === "'none'" || value === "none") return true;
  // Extension / app origin is never listed — any restrictive policy blocks us
  if (!value.includes("*")) return true;
  return false;
}

export async function checkUrlEmbeddable(url) {
  if (isKnownBlockedHost(url)) {
    return { embeddable: false, reason: "known-host" };
  }

  try {
    const response = await fetch(url, {
      method: "GET",
      redirect: "follow",
      credentials: "omit",
      headers: { "Accept": "text/html" },
    });

    if (isBlockedByFrameHeaders(response.headers)) {
      return { embeddable: false, reason: "headers" };
    }

    return { embeddable: true, reason: "ok" };
  } catch {
    // Network/CORS failure in page context — unknown; allow iframe attempt
    return { embeddable: true, reason: "unknown" };
  }
}
