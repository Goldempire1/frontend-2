"use client";

import { STELLAR_NETWORK } from "@/lib/config";

/**
 * Colored banner shown at the top of the page when the build is not targeting
 * Stellar PUBLIC (#1093). Makes staging/testnet deployments unmistakable so
 * users do not treat test data as production (or vice versa).
 */
export function EnvBanner() {
  if (STELLAR_NETWORK === "PUBLIC") return null;

  return (
    <div
      role="status"
      className="w-full bg-amber-500 px-4 py-1.5 text-center text-xs font-semibold uppercase tracking-wide text-amber-950"
    >
      {STELLAR_NETWORK === "TESTNET" ? "Testnet" : "Staging"} — not production
    </div>
  );
}
