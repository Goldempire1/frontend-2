# Architecture Decision Records

Short records of the significant design choices in this codebase, so new
contributors do not have to reconstruct them from source comments.

| ADR | Decision |
| --- | --- |
| [0001](0001-jwt-auth-localstorage.md) | JWT auth stored in localStorage |
| [0002](0002-nonce-csp-middleware.md) | Nonce-based Content-Security-Policy in middleware |
| [0003](0003-mock-data-fallback.md) | Mock-data fallback for data fetchers |
| [0004](0004-opt-in-indexability.md) | Opt-in search-engine indexability for contributor profiles |

Format: Status → Context → Decision → Consequences → Alternatives considered.
Add a new ADR when a decision is hard to reverse or surprising to a new reader;
update the Status line if the decision is later superseded.
