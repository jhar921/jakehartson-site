/**
 * Access sign-in helper checks (no browser).
 * Run: node scripts/test-access.mjs
 */
import { accessLoginUrl, isAccessBlocked, isAccessDenied, isAccessError, isSigninAttempt } from "../public/lifts-access.js";

let passed = 0;
function assert(cond, msg) {
  if (!cond) throw new Error(`FAIL: ${msg}`);
  passed++;
}

assert(isAccessBlocked({ status: 401 }) === true, "401 is Access blocked");
assert(isAccessBlocked({ status: 403 }) === true, "403 is Access blocked");
assert(isAccessBlocked({ status: 302 }) === true, "302 is Access blocked");
assert(isAccessBlocked({ status: 0, type: "opaqueredirect" }) === true, "opaqueredirect is Access blocked");
assert(isAccessBlocked({ status: 200 }) === false, "200 is not Access blocked");
assert(isAccessBlocked({ status: 500 }) === false, "500 is not Access blocked");
assert(isAccessBlocked(null) === false, "null is not Access blocked");

assert(isAccessError({ access: true, status: 401 }) === true, "flagged error is Access");
assert(isAccessError({ status: 401 }) === true, "401 error is Access");
assert(isAccessError({ status: 403 }) === true, "403 error is Access");
assert(isAccessError({ message: "Failed to fetch" }) === false, "plain TypeError is not classified as Access");

const href = accessLoginUrl({ origin: "https://lifts.jakehartson.com", host: "lifts.jakehartson.com" }, 1730000000000);
const url = new URL(href);
assert(href === "https://lifts.jakehartson.com/?signin=1730000000000", "Sign in href is a cache-busted app root");
assert(href !== "https://lifts.jakehartson.com/", "Sign in href is not the bare current URL");
assert(url.origin === "https://lifts.jakehartson.com", "login URL stays on the app origin");
assert(url.pathname === "/", "login path is the app root, not the Access login path");
assert(url.searchParams.get("signin") === "1730000000000", "signin query is the timestamp");
assert(isSigninAttempt({ href, origin: "https://lifts.jakehartson.com" }) === true, "cache-busted href is a sign-in attempt");
assert(isSigninAttempt({ href: "https://lifts.jakehartson.com/", origin: "https://lifts.jakehartson.com" }) === false, "bare root is not a sign-in attempt");
assert(isAccessDenied({ status: 403 }) === true, "403 is Access denied");
assert(isAccessDenied({ status: 401 }) === false, "401 is not Access denied");
const later = accessLoginUrl({ origin: "https://lifts.jakehartson.com" }, 1730000000001);
assert(later !== href, "each Sign in href gets a new signin token");

console.log(`ok: ${passed} access sign-in checks passed`);
