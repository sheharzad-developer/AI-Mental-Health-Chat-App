"use client";

import { useState } from "react";
import { PageLink } from "@/components/PageLink";
import { Portrait } from "@/components/Portrait";
import type { Doctor } from "@/lib/doctors";

const firstSentence = (bio: string) => bio.split(/\n/)[0];

/** Portraits to browse, narrowed by a language you'd be comfortable talking in. */
export function TherapistList({ doctors }: { doctors: Doctor[] }) {
  const [language, setLanguage] = useState<string | null>(null);
  const languages = [...new Set(doctors.flatMap((d) => d.languages))].sort();
  const shown = language ? doctors.filter((d) => d.languages.includes(language)) : doctors;

  return (
    <>
      {languages.length > 1 && (
        <div className="mt-8 flex flex-wrap items-center gap-2" role="group" aria-label="Language">
          {[null, ...languages].map((option) => (
            <button
              key={option ?? "any"}
              type="button"
              aria-pressed={language === option}
              onClick={() => setLanguage(option)}
              className="btn bg-wash px-4 font-normal hover:bg-wash-strong aria-pressed:bg-ink aria-pressed:font-medium aria-pressed:text-paper"
            >
              {option ?? "Any language"}
            </button>
          ))}
        </div>
      )}
      <p aria-live="polite" className="sr-only">
        {language && `${shown.length} speaking ${language}`}
      </p>

      <ul className="mt-10 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((doctor, i) => (
          <li key={doctor.id} className="rise">
            <PageLink href={`/doctors/${doctor.id}`} className="group block rounded-[2rem]">
              <Portrait
                src={doctor.photo_url}
                name=""
                width={410}
                height={460}
                phase={i * 0.37}
                eager={i < 3}
                className="aspect-[41/46] rounded-t-[2rem]"
              />
              <h2 className="mt-4 text-[1.625rem] font-light leading-tight tracking-tight group-hover:text-leaf">
                {doctor.name}
              </h2>
              <p className="mt-1.5 font-medium">{doctor.specialty}</p>
              <p className="mt-2 line-clamp-3 leading-relaxed text-ink-2">
                {firstSentence(doctor.bio)}
              </p>
              <p className="mt-3 text-sm text-ink-3">
                {doctor.years_experience} years’ experience. Speaks {listOf(doctor.languages)}.
              </p>
            </PageLink>
          </li>
        ))}
      </ul>
    </>
  );
}

const listOf = (words: string[]) => new Intl.ListFormat("en", { type: "conjunction" }).format(words);
