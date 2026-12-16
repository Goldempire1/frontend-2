"use client";

import { type ReactNode, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useWalletAction } from "@/hooks/useWalletAction";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";

/**
 * Wallet-gated action wrapper (#1090).
 * Requires a signed-in user and a connected Stellar wallet before `onAction` runs.
 */
export function WalletGatedAction({
  children,
  requireUser = true,
  disabled,
  loading,
  onAction,
  connectLabel = "Connect a Stellar wallet to continue.",
}: {
  children: ReactNode;
  requireUser?: boolean;
  disabled?: boolean;
  loading?: boolean;
  onAction: (walletAddress: string) => Promise<void> | void;
  connectLabel?: string;
}) {
  const router = useRouter();
  const { user } = useAuth();
  const { runWithWallet, connecting } = useWalletAction();
  const [pending, setPending] = useState(false);

  const handleClick = async () => {
    if (requireUser && !user) {
      router.push("/connect");
      return;
    }
    setPending(true);
    try {
      const result = await runWithWallet(async (walletAddress) => {
        await onAction(walletAddress);
      }, connectLabel);
      if (result && result.ok === false) {
        // error surfaced by caller / toast
      }
    } finally {
      setPending(false);
    }
  };

  return (
    <Button
      size="lg"
      onClick={handleClick}
      disabled={disabled}
      loading={loading || pending || connecting}
    >
      {loading || pending || connecting ? "Submitting..." : children}
    </Button>
  );
}