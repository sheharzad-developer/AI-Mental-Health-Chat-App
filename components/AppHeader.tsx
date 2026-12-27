import { signOut } from "@/auth";
import { Icon, type IconName } from "@/components/icons";
import { Wordmark } from "@/components/Logo";
import { PageLink } from "@/components/PageLink";
import { accountLabel } from "@/lib/demo";

type Section = "chat" | "doctors" | "community" | "bookings";

const NAV: { key: Section; href: string; label: string; icon: IconName }[] = [
  { key: "chat", href: "/chat", label: "Chat", icon: "chat" },
  { key: "doctors", href: "/doctors", label: "Therapists", icon: "therapist" },
  { key: "community", href: "/community", label: "Community", icon: "community" },
  { key: "bookings", href: "/bookings", label: "Bookings", icon: "calendar" },
];

/** Links across the top on larger screens, and a tab bar at the bottom on phones. */
export function AppHeader({ email, active }: { email: string; active?: Section }) {
  const account = accountLabel(email);
  return (
    <header className="sticky top-0 z-30 shrink-0 bg-paper">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-5 sm:h-[4.5rem] sm:px-8">
        <PageLink href="/chat" className="flex shrink-0">
          <Wordmark />
        </PageLink>

        <nav aria-label="Main" className="ml-6 hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <PageLink
              key={item.key}
              href={item.href}
              aria-current={active === item.key ? "page" : undefined}
              className="btn px-4 font-normal text-ink-2 hover:bg-wash hover:text-ink aria-[current=page]:bg-wash-strong aria-[current=page]:font-medium aria-[current=page]:text-ink"
            >
              {item.label}
            </PageLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <span className="mr-2 hidden max-w-56 truncate text-sm text-ink-3 xl:inline" title={account}>
            {account}
          </span>
          <PageLink href="/pricing" className="btn btn-line">
            Upgrade
          </PageLink>
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/" });
            }}
          >
            <button
              type="submit"
              aria-label="Sign out"
              title="Sign out"
              className="btn -mr-3 w-11 p-0 text-ink-2 hover:bg-wash hover:text-ink"
            >
              <Icon name="signOut" />
            </button>
          </form>
        </div>
      </div>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-rule bg-paper pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {NAV.map((item) => (
          <PageLink
            key={item.key}
            href={item.href}
            aria-current={active === item.key ? "page" : undefined}
            className="flex h-16 flex-col items-center justify-center gap-1 text-xs text-ink-2 aria-[current=page]:font-medium aria-[current=page]:text-leaf"
          >
            <Icon name={item.icon} size={22} />
            {item.label}
          </PageLink>
        ))}
      </nav>
    </header>
  );
}
