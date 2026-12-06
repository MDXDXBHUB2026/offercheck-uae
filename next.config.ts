import type { NextConfig } from "next";
import { SW_HEADERS } from "./src/lib/serviceWorker";

export const SW_HEADER_LIST = Object.entries(SW_HEADERS).map(([key, value]) => ({ key, value }));

// Static security headers on every route, API included.
// - Content-Security-Policy is not here: it carries a per-request nonce, so src/proxy.ts sets it
//   on every page (policy in src/lib/csp.ts).
// - Permissions-Policy turns off camera, microphone and geolocation for the page and any frame.
//   Listen uses speech output only (speechSynthesis), which needs none of them.
// - Strict-Transport-Security is not set here: Vercel already sends
//   `max-age=63072000; includeSubDomains; preload` on the deployment (checked 2026-11-15), and
//   `next start` on plain-http localhost must not send it.
export const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "no-referrer" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

// The redesign moved the Warning signs page into Legal Guidelines; old links keep working. /about
// was redirected to /legal#about until production hardening Phase 3 (2026-11-15), when it became
// its own page again (src/app/about/page.tsx).
// Threat Radar was removed (owner decision, 2026-11-23, production Phase 5b): /radar answers 308 and
// goes to the analyzer.
// The Encrypted Vault was removed (owner decision, 2026-11-23, production Phase 6, replaced by the
// Action & Report Kit under every result): /vault answers 308 and goes to the analyzer.
export const REDIRECTS = [
  { source: "/guide", destination: "/legal", permanent: false },
  { source: "/radar", destination: "/check", permanent: true },
  { source: "/vault", destination: "/check", permanent: true },
];

// Browsers ask for /favicon.ico before they read the page's icon links. It serves the existing 192px
// app icon (no new design); the proxy matcher skips paths with a file extension, so no CSP nonce work.
export const REWRITES = [{ source: "/favicon.ico", destination: "/icons/icon-192.png" }];

const nextConfig: NextConfig = {
  async rewrites() {
    return REWRITES;
  },
  async redirects() {
    return REDIRECTS;
  },
  async headers() {
    return [
      { source: "/:path*", headers: SECURITY_HEADERS },
      // Phase 4a: the service worker is never cached, so a new deploy's worker is found at once
      // (also set by its route, src/app/sw.js/route.ts; this wins over any default for static routes).
      { source: "/sw.js", headers: SW_HEADER_LIST },
    ];
  },
};

export default nextConfig;
