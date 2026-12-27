"use client";

import Link, { useLinkStatus } from "next/link";
import type { ComponentProps } from "react";
import { createPortal } from "react-dom";

/** A link that shows the next page is on its way, for when the database is slow. */
export function PageLink({ children, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link {...props}>
      {children}
      <Progress />
    </Link>
  );
}

/** A line across the top of the screen until the page changes. */
function Progress() {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  return createPortal(<span aria-hidden className="page-progress" />, document.body);
}
