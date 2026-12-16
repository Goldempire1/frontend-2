# ADR 0004: Opt-in search-engine indexability for contributor profiles

## Status

Accepted

## Context

Contributor profile pages (`/reputation/[handle]`) server-render a real GitHub
handle, avatar, organisations, and lifetime earnings. The previous behaviour
treated every profile as indexable: `robots.ts` allowed crawling and
`sitemap.ts` enumerated every handle from the `/users` endpoint — a public,
crawlable directory of who earns what, tied to real identities.

## Decision

- **Default: opt-in for search-engine indexability, public by direct link.**
  A profile stays reachable at its URL but is not submitted to or indexed by
  search engines unless the contributor has explicitly opted in.
- The opt-in is read defensively from `isProfilePublic` on the `/users`
  response (`profileIsIndexable` in `src/lib/seo-policy.ts`). The field does
  not exist on the backend yet, so today **nothing is indexed** — the safe
  side of the tradeoff.
- The policy is enforced consistently across `src/lib/seo-policy.ts`,
  `src/app/robots.ts`, and `src/app/sitemap.ts`. `fetchIndexableReputationHandles`
  is the single filter point.
- Lifetime earnings remain server-rendered for opted-in profiles;
  client-fetching-and-gating them would only hide them from crawlers that were
  already granted permission.

## Consequences

- Search indexing is effectively irreversible (removal requests are slow and
  incomplete), so fail-safe (not indexed) beats fail-open (indexed).
- The cost is recoverable lost SEO surface that the contributor can unlock at
  any time once the backend ships the flag and a settings UI.
- When the backend adds `isProfilePublic`, profiles become indexable with no
  further frontend change.

## Alternatives considered

- **Index-by-default with opt-out**: harm is permanent for anyone who never
  visits the setting; rejected.
- **Client-side gate on earnings**: hides from JS-disabled crawlers that were
  already opted in, breaks no-JS users; rejected.
