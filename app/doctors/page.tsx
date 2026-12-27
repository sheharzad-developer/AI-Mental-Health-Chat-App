import type { Metadata } from "next";
import { auth } from "@/auth";
import { AppHeader } from "@/components/AppHeader";
import { TherapistList } from "@/components/TherapistList";
import { listDoctors } from "@/lib/doctors";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Therapists" };

export default async function DoctorsPage() {
  const [session, doctors] = await Promise.all([auth(), listDoctors()]);
  const email = session?.user?.email ?? "";

  return (
    <div className="flex min-h-dvh flex-1 flex-col">
      <AppHeader email={email} active="doctors" />

      <main className="mx-auto w-full max-w-7xl flex-1 px-5 pb-32 pt-8 sm:px-8 md:pb-24 lg:pt-12">
        <h1 className="display text-[clamp(2.5rem,5.5vw,4.25rem)]">Find your therapist</h1>
        <p className="mt-4 max-w-xl text-lg font-light leading-relaxed text-ink-2">
          Read how each of them works, then book a 30-minute video session for $9.99.
        </p>

        {doctors.length === 0 ? (
          <p className="mt-12 rounded-[2rem] bg-wash p-8 text-lg font-light">
            No therapists are listed yet. Please check back soon.
          </p>
        ) : (
          <TherapistList doctors={doctors} />
        )}
      </main>
    </div>
  );
}
