import type { Metadata } from "next";
import { PageLink } from "@/components/PageLink";
import { ScenePage } from "@/components/ScenePage";
import { skyViewport } from "@/lib/viewport";

export const metadata: Metadata = { title: "Page not found" };
export const viewport = skyViewport;

export default function NotFound() {
  return (
    <ScenePage
      title="We can’t find that page"
      agitation={0.3}
      actions={
        <PageLink href="/chat" className="btn btn-ink min-h-12 px-6">
          Go to your chat
        </PageLink>
      }
    >
      The link may be old, or the address may have a typo.
    </ScenePage>
  );
}
