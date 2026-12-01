/**
 * Detect Cloudflare Access blocks and build a cache-busted Sign in href.
 * A top-level navigation to a new same-origin URL (not the current one)
 * lets the browser reach Access; fetch cannot, and a same-URL href may not.
 */
export function isAccessBlocked(res) {
  if (!res) return false;
  if (res.type === "opaqueredirect") return true;
  const status = res.status;
  if (status === 401 || status === 403) return true;
  if (status >= 300 && status < 400) return true;
  return false;
}

export function isAccessError(err) {
  if (!err) return false;
  if (err.access) return true;
  return err.status === 401 || err.status === 403;
}

/** True when the Worker rejected a session that already reached it (not an Access 302). */
export function isAccessDenied(err) {
  return Boolean(err && err.status === 403);
}

export function isSigninAttempt(loc = globalThis.location) {
  try {
    const href = loc.href || `${loc.origin || ""}/`;
    return new URL(href, loc.origin || "https://lifts.jakehartson.com").searchParams.has("signin");
  } catch {
    return false;
  }
}

/**
 * Cache-busted app root. Use as an <a href> so login is a full document
 * navigation that is not the current URL.
 */
export function accessLoginUrl(loc = globalThis.location, now = Date.now()) {
  const url = new URL("/", loc.origin);
  url.searchParams.set("signin", String(now));
  return url.href;
}
