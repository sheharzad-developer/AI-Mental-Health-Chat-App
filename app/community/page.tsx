import type { Metadata } from "next";
import { auth } from "@/auth";
import { AppHeader } from "@/components/AppHeader";
import { CommunityRoom } from "@/components/CommunityRoom";
import { listMessages } from "@/lib/community";
import { isDemo } from "@/lib/demo";
import { SAMPLE_ROOM } from "@/lib/demo-content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Community" };

export default async function CommunityPage() {
  const session = await auth();
  const email = session?.user?.email ?? "";
  // If this fails the room opens empty, and fills once it can connect.
  const messages = await listMessages(email).catch(() => []);

  return (
    <div className="flex h-dvh flex-none flex-col overflow-hidden">
      <AppHeader email={email} active="community" />
      <CommunityRoom
        initialMessages={messages}
        samples={isDemo(email) ? SAMPLE_ROOM : []}
        now={new Date().toISOString()}
      />
    </div>
  );
}
