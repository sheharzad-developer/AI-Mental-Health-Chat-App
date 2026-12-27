import type { Metadata } from "next";
import { PageLink } from "@/components/PageLink";
import { ScenePage } from "@/components/ScenePage";
import { skyViewport } from "@/lib/viewport";

export const metadata: Metadata = { title: "You’re Premium" };
export const viewport = skyViewport;

export default function SuccessPage() {
  return (
    <ScenePage
      title="You’re Premium"
      actions={
        <PageLink href="/chat" className="btn btn-ink min-h-12 px-6">
          Continue to chat
        </PageLink>
      }
    >
      Thanks for upgrading. Your subscription is now active, and Stripe will email you the receipt.
    </ScenePage>
  );
}
