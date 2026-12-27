import type { ReactNode } from "react";
import { Wordmark } from "@/components/Logo";
import { PageLink } from "@/components/PageLink";
import { Scene } from "@/components/Scene";

/** A full-screen moment: one message in the sky above the landscape. */
export function ScenePage({
  title,
  children,
  actions,
  agitation = 0,
}: {
  title: string;
  children: ReactNode;
  actions: ReactNode;
  agitation?: number;
}) {
  return (
    <main className="relative isolate flex min-h-[max(100dvh,38rem)] flex-1 flex-col overflow-hidden [--horizon:0.7] [--sun-r:58] [--sun-x:0.76] sm:[--horizon:0.66] sm:[--sun-r:112]">
      <Scene agitation={agitation} cue interactive className="-z-10" />
      <header className="px-5 py-4 sm:px-8 sm:py-6">
        <div className="mx-auto max-w-7xl">
          <PageLink href="/chat">
            <Wordmark />
          </PageLink>
        </div>
      </header>
      <div className="px-5 pt-[7vh] sm:px-8">
        <div className="rise mx-auto max-w-7xl">
          <h1 className="display max-w-[12em] text-[clamp(2.5rem,6vw,5rem)]">{title}</h1>
          <p className="mt-5 max-w-md text-lg font-light leading-relaxed">{children}</p>
          <div className="mt-8 flex flex-wrap gap-3">{actions}</div>
        </div>
      </div>
    </main>
  );
}
