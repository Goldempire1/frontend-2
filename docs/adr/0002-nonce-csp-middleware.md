# ADR 0002: Nonce-based Content-Security-Policy in middleware

## Status

Accepted

## Context

The app injects inline hydration scripts (React 19) and must load the Freighter
wallet extension's content scripts. A static `script-src 'unsafe-inline'`
would allow any injected inline script to execute.

## Decision

- `middleware.ts` generates a per-request cryptographic nonce and sets the
  `Content-Security-Policy` response header with
  `script-src 'self' 'nonce-<nonce>' 'strict-dynamic'`.
- The nonce is exposed to the app via the `x-nonce` request header so
  `layout.tsx` can pass it to React's `nonce` prop on the root `<html>`
  element (React 19 threads it through to hydration inline scripts).
- `next.config.ts` carries the non-CSP security headers (X-Frame-Options
  replaced by `frame-ancestors`, `X-Content-Type-Options: nosniff`,
  `Referrer-Policy: strict-origin-when-cross-origin`).
- Freighter wallet extension content scripts are not blocked by CSP (browser
  extensions inject with extension privileges).

## Consequences

- Injected inline `<script>` tags and inline event handlers without the nonce
  no longer execute.
- The nonce must be unique per response; reusing it would let a captured one
  authorize scripts on later pages.
- The API origin (`MERGEFI_API_ORIGIN`) is added to `connect-src` so `fetch`
  calls to the backend are allowed.

## Alternatives considered

- **`script-src 'unsafe-inline'`**: simplest, but allows arbitrary inline
  script execution (XSS).
- **Hash-based CSP**: hashes must be recomputed on every bundle change and
  break on any runtime inline script (e.g. React hydration).
