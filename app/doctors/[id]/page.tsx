import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { auth } from "@/auth";
import { AppHeader } from "@/components/AppHeader";
import { BookingForm } from "@/components/BookingForm";
import { FormNotice } from "@/components/FormNotice";
import { Icon } from "@/components/icons";
import { PageLink } from "@/components/PageLink";
import { Portrait } from "@/components/Portrait";
import { tomorrow } from "@/lib/dates";
import { getDoctor } from "@/lib/doctors";
import { bookSession } from "./actions";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
};

/** What went wrong with a booking. The codes are set in actions.ts. */
const BOOKING_ERRORS: Record<string, string> = {
  when: "Please pick a day and a time first.",
  save: "We couldn’t save your booking. Please try again in a moment.",
};

// The page and its title both need the therapist, so look them up once.
const loadDoctor = cache(getDoctor);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const doctor = await loadDoctor((await params).id);
  return doctor ? { title: `${doctor.name}, ${doctor.specialty}` } : {};
}

export default async function DoctorProfilePage({ params, searchParams }: Props) {
  const [{ id }, { error }, session] = await Promise.all([params, searchParams, auth()]);
  const doctor = await loadDoctor(id);
  if (!doctor) notFound();

  return (
    <div className="flex min-h-dvh flex-1 flex-col">
      <AppHeader email={session?.user?.email ?? ""} active="doctors" />

      <main className="mx-auto w-full max-w-7xl flex-1 px-5 pb-32 pt-3 sm:px-8 md:pb-24">
        <PageLink href="/doctors" className="btn -ml-3 px-3 font-normal text-ink-2 hover:text-ink">
          <Icon name="arrowLeft" size={18} />
          All therapists
        </PageLink>

        <div className="mt-3 grid gap-12 lg:grid-cols-[minmax(0,1fr)_27rem] lg:gap-16">
          <article>
            <Portrait
              src={doctor.photo_url}
              name={`Portrait of ${doctor.name}`}
              width={800}
              height={470}
              eager
              moving
              className="aspect-[4/3.4] rounded-t-[2rem] sm:aspect-[80/47]"
            />
            <h1 className="display mt-6 text-[clamp(2.5rem,5.5vw,4.25rem)]">{doctor.name}</h1>
            <p className="mt-3 text-xl font-light text-leaf">{doctor.specialty}</p>
            <a href="#book" className="btn btn-mint mt-6 min-h-12 px-6 lg:hidden">
              Book a session
            </a>

            <dl className="mt-8 grid gap-x-10 border-t border-rule sm:grid-cols-[auto_auto_1fr]">
              <Fact label="Qualifications" value={doctor.credentials} />
              <Fact label="Experience" value={`${doctor.years_experience} years`} />
              <Fact label="Speaks" value={doctor.languages.join(", ")} />
            </dl>

            <div className="mt-8 max-w-2xl space-y-4 text-lg font-light leading-relaxed">
              {doctor.bio.split(/\n+/).map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
          </article>

          <aside id="book" className="scroll-mt-20 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-[2rem] bg-wash p-5 sm:p-7">
              {error && (
                <FormNotice>{BOOKING_ERRORS[error] ?? "Something went wrong. Please try again."}</FormNotice>
              )}
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="text-2xl font-light tracking-tight">Book a session</h2>
                <p className="text-2xl font-light tracking-tight">$9.99</p>
              </div>
              <p className="mt-1 text-ink-2">30 minutes, by video</p>
              <BookingForm
                action={bookSession.bind(null, doctor.id)}
                firstDay={tomorrow()}
                takesPayment={Boolean(process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK)}
              />
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b border-rule py-4 sm:border-b-0">
      <dt className="text-sm text-ink-3">{label}</dt>
      <dd className="mt-0.5">{value}</dd>
    </div>
  );
}
