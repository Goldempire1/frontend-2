import type { BountyStatus } from "@/types/bounty";

/** Canonical color class per bounty status (#1091). */
export const BOUNTY_STATUS_COLORS: Record<BountyStatus, string> = {
  open: "text-green-600 bg-green-50 border-green-200",
  funded: "text-teal-600 bg-teal-50 border-teal-200",
  claimed: "text-blue-600 bg-blue-50 border-blue-200",
  in_review: "text-yellow-600 bg-yellow-50 border-yellow-200",
  merged: "text-purple-600 bg-purple-50 border-purple-200",
  release_failed: "text-orange-700 bg-orange-50 border-orange-200",
  paid: "text-purple-600 bg-purple-50 border-purple-200",
  refunded: "text-red-600 bg-red-50 border-red-200",
  expired: "text-red-600 bg-red-50 border-red-200",
  unknown: "text-gray-600 bg-gray-50 border-gray-200",
};

/** Canonical human label per bounty status (#1091). */
export const BOUNTY_STATUS_LABELS: Record<BountyStatus, string> = {
  open: "Open",
  funded: "Funded",
  claimed: "Claimed",
  in_review: "In Review",
  merged: "Merged",
  release_failed: "Payout Failed",
  paid: "Paid",
  refunded: "Refunded",
  expired: "Expired",
  unknown: "Unknown",
};
