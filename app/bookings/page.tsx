import type { Metadata } from "next";
import { auth } from "@/auth";
import { AppHeader } from "@/components/AppHeader";
import { PageLink } from "@/components/PageLink";
import { Portrait, PortraitDot } from "@/components/Portrait";
import { WaveArt } from "@/components/WaveArt";
import { listBookings, type Booking, type BookingStatus } from "@/lib/bookings";
import { splitByNow, untilDay } from "@/lib/dates";
import { prepareDemo } from "@/lib/demo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Your sessions" };

const STATUS: Record<BookingStatus, string> = {
  booked: "Booked, nothing to pay",
  paid: "Paid",
  pending_payment: "Payment not confirmed",
  cancelled: "Cancelled",
};

type Props = { searchParams: Promise<{ new?: string }> };

export default async function BookingsPage({ searchParams }: Props) {
  const [session, { new: newId }] = await Promise.all([auth(), searchParams]);
  const email = session!.user!.email!;

  await prepareDemo(email);
  const bookings = await listBookings(email);
  const { upcoming, past } = splitByNow(bookings, (b) => b.scheduled_for);
  const next = upcoming.find((b) => b.status !== "cancelled");
  // Right after booking, that session leads, even when another one is sooner.
  const booked = upcoming.find((b) => b.id === newId);
  const first = booked ?? next;
  const others = upcoming.filter((b) => b !== first);

  return (
    <div className="flex min-h-dvh flex-1 flex-col">
      <AppHeader email={email} active="bookings" />

      <main className="mx-auto w-full max-w-7xl flex-1 px-5 pb-32 pt-8 sm:px-8 md:pb-24 lg:pt-12">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <h1 className="display text-[clamp(2.5rem,5.5vw,4.25rem)]">Your sessions</h1>
          {bookings.length > 0 && (
            <PageLink href="/doctors" className="btn btn-line">
              Book another
            </PageLink>
          )}
        </div>

        {bookings.length === 0 && <Empty />}
        {first && <MainSession booking={first} isNew={first === booked} />}
        {others.length > 0 && (
          <Sessions title={first && first === next ? "After that" : "Coming up"} items={others} />
        )}
        {past.length > 0 && <Sessions title="Past" items={past} />}
      </main>
    </div>
  );
}

const dayOf = (date: Date) =>
  date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

const timeOf = (date: Date) =>
  date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

function MainSession({ booking, isNew }: { booking: Booking; isNew: boolean }) {
  const date = new Date(booking.scheduled_for);
  const therapist = booking.therapist;
  return (
    <section
      aria-labelledby="main-session"
      className="mt-10 grid overflow-hidden rounded-[2rem] bg-deep text-on-deep [--water:var(--deep)] md:grid-cols-[minmax(0,1fr)_minmax(0,25rem)]"
    >
      <div className="flex flex-col p-6 sm:p-10">
        <h2 id="main-session" className="text-on-deep-2">
          {isNew ? "Your session is booked" : `Your next session is ${untilDay(date)}`}
        </h2>
        <p className="display mt-4 text-[clamp(2.25rem,4.8vw,4rem)]">
          {dayOf(date)}
          <span className="block">at {timeOf(date)}</span>
        </p>
        <div className="mt-10 md:mt-auto md:pt-14">
          <p className="text-2xl font-light tracking-tight">{therapist.name}</p>
          <p className="mt-1 text-on-deep-2">{therapist.specialty}</p>
          {booking.notes && (
            <p className="mt-4 max-w-md leading-relaxed text-on-deep-2">
              Your note: “{booking.notes}”
            </p>
          )}
          <p className="mt-6 text-sm text-on-deep-2">
            30 minutes, by video. {STATUS[booking.status]}.
          </p>
        </div>
      </div>
      <Portrait
        src={therapist.photo_url}
        name={`Portrait of ${therapist.name}`}
        width={400}
        height={460}
        eager
        moving
        className="order-first h-72 md:order-none md:h-full md:min-h-[27rem]"
      />
    </section>
  );
}

function Sessions({ title, items }: { title: string; items: Booking[] }) {
  return (
    <section className="mt-14">
      <h2 className="text-2xl font-light tracking-tight">{title}</h2>
      <ul className="mt-4 border-b border-rule">
        {items.map((booking) => (
          <Row key={booking.id} booking={booking} />
        ))}
      </ul>
    </section>
  );
}

function Row({ booking }: { booking: Booking }) {
  const date = new Date(booking.scheduled_for);
  const therapist = booking.therapist;
  return (
    <li className="grid grid-cols-[3rem_3.5rem_minmax(0,1fr)] items-center gap-x-4 gap-y-1 border-t border-rule py-5 sm:grid-cols-[3.5rem_3.5rem_minmax(0,1fr)_auto] sm:gap-x-6">
      <p className="text-center" aria-hidden>
        <span className="block text-sm text-ink-3">
          {date.toLocaleDateString("en-US", { month: "short" })}
        </span>
        <span className="display block text-4xl">{date.getDate()}</span>
      </p>
      <PortraitDot src={therapist.photo_url} name="" />
      <div className="col-start-3">
        <h3 className="text-lg font-medium leading-snug">{therapist.name}</h3>
        <p className="mt-0.5 text-ink-2">
          {dayOf(date)} at {timeOf(date)}
        </p>
        {booking.notes && (
          <p className="mt-1 max-w-xl text-sm leading-relaxed text-ink-3">“{booking.notes}”</p>
        )}
      </div>
      <p className="col-start-3 text-sm text-ink-2 sm:col-start-4">{STATUS[booking.status]}</p>
    </li>
  );
}

function Empty() {
  return (
    <section className="mt-10 overflow-hidden rounded-[2rem] bg-deep text-on-deep md:grid md:grid-cols-2">
      <div className="p-6 sm:p-10 lg:py-16">
        <h2 className="display text-[clamp(1.875rem,3.6vw,3rem)]">Nothing booked yet</h2>
        <p className="mt-4 max-w-md text-lg font-light leading-relaxed text-on-deep-2">
          When you’d like to talk to a person, pick a therapist and a time. Your sessions will show
          here.
        </p>
        <PageLink href="/doctors" className="btn btn-mint mt-8 min-h-12 px-6">
          Meet the therapists
        </PageLink>
      </div>
      <div className="h-52 md:h-auto md:[mask-image:linear-gradient(90deg,transparent,black_45%)]">
        <WaveArt
          width={600}
          height={360}
          lines={[
            { y: 158, amp: 30, period: 380, seconds: 9, stroke: "#00c38e", width: 3, rider: { x: 296, r: 18, fill: "#ffb891" } },
            { y: 212, amp: 30, period: 380, seconds: 9, stroke: "#c3ffe8", width: 3, rider: { x: 392, r: 18, fill: "#ffffff" } },
          ]}
        />
      </div>
    </section>
  );
}
