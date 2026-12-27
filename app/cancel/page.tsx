import type { Metadata } from "next";
import { PageLink } from "@/components/PageLink";
import { ScenePage } from "@/components/ScenePage";
import { skyViewport } from "@/lib/viewport";

export const metadata: Metadata = { title: "Checkout cancelled" };
export const viewport = skyViewport;

export default function CancelPage() {
  return (
    <ScenePage
      title="Checkout cancelled"
      actions={
        <>
          <PageLink href="/chat" className="btn btn-ink min-h-12 px-6">
            Back to chat
          </PageLink>
          <PageLink href="/pricing" className="btn btn-line min-h-12 px-6">
            Look at the plans again
          </PageLink>
        </>
      }
    >
      No charge was made. You can upgrade any time when you’re ready.
    </ScenePage>
  );
}
