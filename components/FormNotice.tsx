"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * A problem reported after a redirect. The form it belongs to sits far down the
 * page, so take the visitor there instead of leaving them at the top wondering
 * why nothing happened.
 */
export function FormNotice({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    ref.current?.scrollIntoView({ block: "center" });
  }, []);

  return (
    <div
      ref={ref}
      role="alert"
      tabIndex={-1}
      className="mb-5 rounded-2xl bg-danger-wash px-4 py-3 text-sm leading-relaxed text-danger outline-none"
    >
      {children}
    </div>
  );
}
