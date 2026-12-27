import { hasGoogle, signIn } from "@/auth";
import { signInAsDemoAction } from "@/app/actions/auth";
import { AuthForm } from "@/components/AuthForm";
import { DemoLoginCard } from "@/components/DemoLoginCard";
import { ExampleChat } from "@/components/ExampleChat";
import { FormNotice } from "@/components/FormNotice";
import { Hero } from "@/components/Hero";
import { Icon } from "@/components/icons";
import { Wordmark } from "@/components/Logo";
import { WaveArt } from "@/components/WaveArt";
import { describeAuthError } from "@/lib/auth-errors";
import { isTemporary } from "@/lib/db";
import { DEMO_EMAIL, DEMO_PASSWORD } from "@/lib/demo";
import { skyViewport } from "@/lib/viewport";

export const viewport = skyViewport;

const WILL = [
  "Listen, and say back what it heard",
  "Offer one small step, never an order",
  "Point you to a person when an app isn’t enough",
];

const WONT = [
  "Diagnose you",
  "Suggest medication or doses",
  "Try to handle a crisis on its own",
];

const STEPS = [
  {
    title: "Create a free account",
    body: `With an email${hasGoogle ? " or your Google account" : ""}. No credit card.`,
  },
  {
    title: "Say what’s on your mind",
    body: "A word, a sentence or the whole story. It asks gentle questions back.",
  },
  {
    title: "Reach out when you’re ready",
    body: "Join the community room, or book a session with a therapist.",
  },
];

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; mode?: string }>;
}) {
  const { error, mode } = await searchParams;
  const initialMode = mode === "signup" ? "signup" : "signin";

  return (
    <main className="flex-1">
      <Hero demoAction={signInAsDemoAction} />

      <section className="bg-deep px-5 py-20 text-on-deep sm:px-8 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <ExampleChat />
        </div>
      </section>

      <section id="how" className="px-5 py-20 sm:px-8 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <h2 className="display max-w-[17em] text-[clamp(2rem,4vw,3.25rem)]">
            Go at your own pace, from a quiet chat to a real person
          </h2>
          <div className="mt-10 grid gap-10 md:grid-cols-3 md:gap-6 lg:mt-14 lg:gap-8">
            <Way
              title="Think out loud"
              body="Talk to the companion at any hour. It reflects back what it heard and asks a question or two."
              ground="bg-mint"
              art={
                <WaveArt
                  lines={[
                    {
                      y: 132,
                      amp: 34,
                      period: 260,
                      seconds: 7,
                      stroke: "var(--on-mint)",
                      width: 3,
                      rider: { x: 210, r: 17, fill: "#fff1e2" },
                    },
                  ]}
                />
              }
            />
            <Way
              title="Sit with others"
              body="The community room is live. People share small wins, hard evenings and what helped."
              ground="bg-peach-strong"
              art={
                <WaveArt
                  lines={[
                    { y: 62, amp: 13, period: 210, seconds: 8, stroke: "var(--on-peach)", width: 2, rider: { x: 96, r: 12, fill: "#00c38e" } },
                    { y: 97, amp: 16, period: 250, seconds: 9.5, stroke: "var(--on-peach)", width: 2, rider: { x: 292, r: 12, fill: "#ff8560" } },
                    { y: 132, amp: 18, period: 290, seconds: 7.5, stroke: "var(--on-peach)", width: 2, rider: { x: 176, r: 12, fill: "#fffaf5" } },
                    { y: 167, amp: 15, period: 230, seconds: 8.8, stroke: "var(--on-peach)", width: 2, rider: { x: 338, r: 12, fill: "#00c38e" } },
                    { y: 202, amp: 13, period: 270, seconds: 9, stroke: "var(--on-peach)", width: 2, rider: { x: 78, r: 12, fill: "#ff8560" } },
                  ]}
                />
              }
            />
            <Way
              title="See a therapist"
              body="Browse licensed therapists by specialty and language, then book a 30-minute video session."
              ground="bg-[#03382c]"
              art={
                <WaveArt
                  lines={[
                    { y: 112, amp: 28, period: 300, seconds: 8, stroke: "#00c38e", width: 3, rider: { x: 210, r: 17, fill: "#ffb891" } },
                    { y: 160, amp: 28, period: 300, seconds: 8, stroke: "#c3ffe8", width: 3, rider: { x: 210, r: 17, fill: "#ffffff" } },
                  ]}
                />
              }
            />
          </div>
        </div>
      </section>

      <section id="safety" className="bg-peach px-5 py-20 text-on-peach sm:px-8 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <h2 className="display text-[clamp(2rem,4vw,3.25rem)]">What it is, and what it isn’t</h2>
          <div className="mt-10 grid gap-10 md:grid-cols-2 md:gap-16 lg:mt-14">
            <Commitment title="It will" icon="check" items={WILL} />
            <Commitment title="It won’t" icon="minus" items={WONT} />
          </div>
          <div className="mt-12 rounded-[2rem] bg-peach-strong p-6 sm:p-8 lg:flex lg:items-baseline lg:gap-16">
            <p className="text-xl font-light tracking-tight sm:text-2xl lg:shrink-0">
              In danger right now?
            </p>
            <p className="mt-2 leading-relaxed lg:mt-0">
              Call your local emergency number. In the US and Canada, call or text{" "}
              <a href="tel:988" className="font-medium underline underline-offset-4">
                988
              </a>{" "}
              at any hour. Elsewhere,{" "}
              <a
                href="https://findahelpline.com"
                target="_blank"
                rel="noreferrer"
                className="font-medium underline underline-offset-4"
              >
                findahelpline.com
              </a>{" "}
              lists crisis lines by country.
            </p>
          </div>
        </div>
      </section>

      <section id="get-started" className="bg-field px-3 py-16 text-on-field sm:px-8 lg:py-28">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,29rem)] lg:gap-20">
          <div className="px-2 sm:px-0 lg:flex lg:flex-col lg:justify-between">
            <h2 className="display text-[clamp(2.25rem,5vw,4rem)]">Three small steps. No rush.</h2>
            <ol className="mt-8 max-w-xl">
              {STEPS.map((step, i) => (
                <li
                  key={step.title}
                  className="flex gap-5 border-t border-on-field/20 py-5 last:border-b"
                >
                  <span className="display w-7 shrink-0 text-3xl">{i + 1}</span>
                  <div>
                    <h3 className="text-lg font-medium">{step.title}</h3>
                    <p className="mt-1 leading-relaxed text-on-field-2">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-[2rem] bg-paper p-5 text-ink sm:p-8">
            {error && <FormNotice>{describeAuthError(error)}</FormNotice>}

            <AuthForm initialMode={initialMode} temporary={await isTemporary()} />

            {hasGoogle && (
              <form
                className="mt-3"
                action={async () => {
                  "use server";
                  await signIn("google", { redirectTo: "/chat" });
                }}
              >
                <button type="submit" className="btn btn-line min-h-12 w-full">
                  <GoogleIcon />
                  Continue with Google
                </button>
              </form>
            )}

            <div className="mt-6">
              <DemoLoginCard
                email={DEMO_EMAIL}
                password={DEMO_PASSWORD}
                action={signInAsDemoAction}
              />
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-deep px-5 py-10 text-on-deep sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Wordmark />
          <p className="text-sm text-on-deep-2">
            © {new Date().getFullYear()} AuraAi. Not a substitute for professional care.
          </p>
        </div>
      </footer>
    </main>
  );
}

function Way({
  title,
  body,
  ground,
  art,
}: {
  title: string;
  body: string;
  ground: string;
  art: React.ReactNode;
}) {
  return (
    <div>
      <div className={`h-60 overflow-hidden rounded-[2rem] lg:h-72 ${ground}`}>{art}</div>
      <h3 className="mt-5 text-2xl font-light tracking-tight">{title}</h3>
      <p className="mt-2 leading-relaxed text-ink-2">{body}</p>
    </div>
  );
}

function Commitment({
  title,
  icon,
  items,
}: {
  title: string;
  icon: "check" | "minus";
  items: string[];
}) {
  return (
    <div>
      <h3 className="text-lg font-medium">{title}</h3>
      <ul className="mt-4">
        {items.map((item) => (
          <li
            key={item}
            className="flex items-start gap-4 border-t border-on-peach/20 py-4 text-xl font-light leading-snug tracking-tight sm:text-2xl"
          >
            <Icon name={icon} size={24} className="mt-0.5" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" />
      <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.258c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" />
      <path fill="#FBBC05" d="M3.964 10.707A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.707V4.961H.957A8.997 8.997 0 0 0 0 9c0 1.452.348 2.827.957 4.039l3.007-2.332z" />
      <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.961l3.007 2.332C4.672 5.166 6.656 3.58 9 3.58z" />
    </svg>
  );
}
