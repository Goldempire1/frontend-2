# ADR 0003: Mock-data fallback for data fetchers

## Status

Accepted

## Context

The UI needs to render without a live backend (local development, backend
outage, preview deploys). Every data fetcher in `src/lib/api.ts`
(`fetchBounties`, `fetchMilestones`, `fetchMaintenancePools`, etc.) can fail.

## Decision

- Every read fetcher returns `FetchResult<T> = { data: T; source: "live" | "mock" }`.
- On failure the fetcher falls back to mock fixtures (already in the target
  shape) and sets `source: "mock"`, so callers can show a visible
  "data may be stale" indicator (`DataSourceNotice`).
- Failures are logged at `warn`, not `error` (#939): a dead backend would
  otherwise emit one line per fetch per render and page error alerting.
  Repeats are rate-limited with a 60 s window (`FETCH_LOG_WINDOW_MS`).
- Transient failures (network, 429, 5xx) are retried with exponential backoff
  before falling back (#1082), so a single blip does not show stale fixtures.
- A 404 on `fetchBounty` is "no such bounty", not an outage, and is returned
  as `source: "live"` with `data: undefined` (#925).

## Consequences

- A backend outage is visible to users via the mock-data indicator, not a
  blank page.
- Mock fixtures must stay in the same shape as the API adapters
  (`src/lib/adapters.ts`); a shape drift shows up as wrong UI, not a crash.
- Action endpoints (`apiRequest`) do **not** fall back — hiding a failed
  claim/fund behind mock data would be misleading.

## Alternatives considered

- **Hard-fail the render**: worse UX during outages and local dev.
- **Skeleton-only fallback**: no data to show, so the page is empty rather
  than obviously-stale but usable.
