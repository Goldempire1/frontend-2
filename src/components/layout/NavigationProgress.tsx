"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/**
 * Top-of-page progress bar shown during route transitions (#1097).
 * Thin animated bar that appears on navigation start and fades out
 * shortly after the new route renders.
 */
export function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
    const timer = setTimeout(() => setVisible(false), 400);
    return () => clearTimeout(timer);
  }, [pathname, searchParams]);

  return (
    <div
      aria-hidden="true"
      className={`fixed top-0 start-0 z-[100] h-0.5 bg-indigo-600 transition-opacity duration-300 ${
        visible ? "w-full opacity-100" : "w-0 opacity-0"
      }`}
    />
  );
}
