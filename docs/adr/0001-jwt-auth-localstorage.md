# ADR 0001: JWT auth stored in localStorage

## Status

Accepted

## Context

MergeFi needs a GitHub OAuth session that survives reloads and is available to
both server components (via cookies) and client components (via `AuthContext`).
The backend issues a JWT after the OAuth callback.

## Decision

- The backend issues a JWT after the GitHub OAuth handshake.
- The client stores the JWT in `localStorage` and sends it as
  `Authorization: Bearer <token>` on `apiRequest` calls (`src/lib/auth.ts`).
- `AuthContext` hydrates the session from `localStorage` on mount and exposes
  `user`, `loading`, `login`, `logout`, and `refresh` (`src/context/AuthContext.tsx`).
- Session resolve retries transient failures (network, 429, 5xx) with
  jittered backoff (`REFRESH_RETRY_DELAYS_MS`, #935); only 401/403 tears the
  session down.

## Consequences

- A token in `localStorage` is readable by any same-origin script. XSS would
  expose it. Mitigated by the nonce-based CSP (see ADR 0002).
- Server components cannot read `localStorage`; they rely on the SSR cookie
  path in `src/lib/auth.ssr.ts` where needed.
- Logout is synchronous client-side: clear `localStorage` and reset
  `AuthContext` state. Cross-tab logout is handled via the `storage` event.

## Alternatives considered

- **httpOnly cookies only**: would block client-side `fetch` auth without a
  round-trip and complicates Freighter wallet linking flows that need the
  token in memory.
- **NextAuth.js session**: heavier dependency for a single GitHub provider
  and a custom backend that already issues JWTs.
