import type { Metadata } from "next";
import { auth } from "@/auth";
import { AppHeader } from "@/components/AppHeader";
import { Icon } from "@/components/icons";
import { Scene } from "@/components/Scene";
import { accountLabel } from "@/lib/demo";

export const metadata: Metadata = { title: "Plans" };

const FREE = [
  { text: "20 AI messages per day", included: true },
  { text: "Basic wellness conversation", included: true },
  { text: "No community access", included: false },
  { text: "No priority responses", included: false },
];

const PREMIUM = [
  { text: "Unlimited AI messages", included: true },
  { text: "Community room access", included: true },
  { text: "Priority responses", included: true },
  { text: "Cancel anytime", included: true },
];

export default async function PricingPage() {
  const session = await auth();
  const email = session?.user?.email ?? "";
  const paymentLink = process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK;

  return (
    <div className="flex min-h-dvh flex-1 flex-col">
      <AppHeader email={email} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-5 pb-32 pt-8 sm:px-8 md:pb-24 lg:pt-12">
        <h1 className="display text-[clamp(2.5rem,5.5vw,4.25rem)]">Choose your plan</h1>
        <p className="mt-4 text-lg font-light text-ink-2">
          Signed in as <span className="break-words font-normal text-ink">{accountLabel(email)}</span>
        </p>

        <div className="mt-10 grid gap-5 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <section aria-labelledby="free" className="flex flex-col rounded-[2rem] bg-wash p-6 sm:p-9">
            <h2 id="free" className="text-xl font-light tracking-tight">
              Free
            </h2>
            <Price amount="$0" />
            <Features items={FREE} />
            <p className="mt-auto pt-8 font-medium">This is your current plan</p>
          </section>

          <section
            aria-labelledby="premium"
            className="grid overflow-hidden rounded-[2rem] text-on-deep lg:grid-cols-[minmax(0,1fr)_minmax(0,18rem)]"
          >
            <div className="relative h-52 [--horizon:0.6] [--sun-r:52] [--sun-x:0.76] lg:order-last lg:h-auto lg:[--sun-r:74] lg:[--sun-x:0.5]">
              <Scene />
            </div>
            <div className="relative -mt-px bg-deep p-6 pt-5 sm:p-9 lg:-mr-px lg:mt-0">
              <h2 id="premium" className="text-xl font-light tracking-tight">
                Premium
              </h2>
              <Price amount="$9.99" />
              <Features items={PREMIUM} />
              {paymentLink ? (
                <Subscribe link={paymentLink} />
              ) : (
                <p className="mt-8 leading-relaxed text-on-deep-2">
                  Upgrading isn’t open yet, so there’s nothing to pay.
                </p>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

function Subscribe({ link }: { link: string }) {
  return (
    <>
      <a href={link} className="btn btn-mint mt-8 min-h-12 w-full px-7 sm:w-auto">
        Subscribe to Premium
        <Icon name="arrowRight" size={18} />
      </a>
      <p className="mt-4 text-sm leading-relaxed text-on-deep-2">
        Payment is handled by Stripe.
        {/* Stripe's test payment links look like https://buy.stripe.com/test_… */}
        {link.includes("/test_") && (
          <>
            {" "}
            This is test mode: use card{" "}
            <span className="whitespace-nowrap text-on-deep">4242 4242 4242 4242</span>.
          </>
        )}
      </p>
    </>
  );
}

function Price({ amount }: { amount: string }) {
  return (
    <p className="mt-2">
      <span className="display text-6xl sm:text-7xl">{amount}</span>
      <span className="ml-2 opacity-75">per month</span>
    </p>
  );
}

function Features({ items }: { items: { text: string; included: boolean }[] }) {
  return (
    <ul className="mt-7 space-y-3.5">
      {items.map(({ text, included }) => (
        <li key={text} className={`flex items-start gap-3 text-lg font-light leading-snug ${included ? "" : "opacity-65"}`}>
          <Icon name={included ? "check" : "minus"} size={22} className="mt-px" />
          {text}
        </li>
      ))}
    </ul>
  );
}
