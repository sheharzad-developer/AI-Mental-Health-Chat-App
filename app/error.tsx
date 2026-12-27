"use client";

import { PageLink } from "@/components/PageLink";
import { ScenePage } from "@/components/ScenePage";

/** Shown when a page fails, for example because the database can't be reached. */
export default function ErrorPage({ unstable_retry }: { unstable_retry: () => void }) {
  return (
    <ScenePage
      title="This page didn’t load"
      agitation={0.3}
      actions={
        <>
          <button type="button" onClick={unstable_retry} className="btn btn-ink min-h-12 px-6">
            Try again
          </button>
          <PageLink href="/chat" className="btn btn-line min-h-12 px-6">
            Go to your chat
          </PageLink>
        </>
      }
    >
      That’s on our side, not yours. Please try again in a moment.
    </ScenePage>
  );
}
