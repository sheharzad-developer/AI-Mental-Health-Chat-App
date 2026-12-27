"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { Icon } from "@/components/icons";
import { addDays, formatDay } from "@/lib/dates";

const TIMES = [
  { value: "09:00", label: "9:00 AM" },
  { value: "11:00", label: "11:00 AM" },
  { value: "14:00", label: "2:00 PM" },
  { value: "16:00", label: "4:00 PM" },
];

const choice =
  "flex cursor-pointer flex-col items-center justify-center rounded-2xl bg-paper transition-colors hover:bg-wash-strong peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-leaf";

/** Pick a day from a week at a time, then a time, then pay if that is set up. */
export function BookingForm({
  action,
  firstDay,
  takesPayment,
}: {
  action: (formData: FormData) => Promise<void>;
  /** The first bookable day, as YYYY-MM-DD. */
  firstDay: string;
  /** Whether a payment link is set, so booking continues to Stripe. */
  takesPayment: boolean;
}) {
  const [week, setWeek] = useState(0);
  const [day, setDay] = useState(firstDay);
  const [time, setTime] = useState(TIMES[1]);
  const days = Array.from({ length: 7 }, (_, i) => addDays(firstDay, week * 7 + i));

  return (
    <form action={action} className="mt-6 space-y-6">
      {/* The chosen day may be in a week that's no longer on screen. */}
      <input type="hidden" name="date" value={day} />

      <fieldset>
        <div className="mb-2 flex items-center justify-between">
          <legend className="float-left font-medium">Day</legend>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setWeek(week - 1)}
              disabled={week === 0}
              aria-label="Earlier week"
              className="btn min-h-10 w-10 p-0 hover:bg-wash-strong disabled:opacity-30"
            >
              <Icon name="arrowLeft" size={18} />
            </button>
            <span aria-live="polite" className="min-w-32 text-center text-sm text-ink-2">
              {formatDay(days[0], { month: "short", day: "numeric" })} to{" "}
              {formatDay(days[6], { month: "short", day: "numeric" })}
            </span>
            <button
              type="button"
              onClick={() => setWeek(week + 1)}
              aria-label="Later week"
              className="btn min-h-10 w-10 p-0 hover:bg-wash-strong"
            >
              <Icon name="arrowRight" size={18} />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {days.map((value) => (
            <label key={value}>
              <input
                type="radio"
                name="day"
                value={value}
                checked={day === value}
                onChange={() => setDay(value)}
                aria-label={formatDay(value, { weekday: "long", month: "long", day: "numeric" })}
                className="peer sr-only"
              />
              <span className={`${choice} h-16 gap-0.5`}>
                <span className="text-xs opacity-75">{formatDay(value, { weekday: "short" })}</span>
                <span className="text-lg font-medium leading-none">
                  {formatDay(value, { day: "numeric" })}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 font-medium">Time</legend>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-2">
          {TIMES.map((option) => (
            <label key={option.value}>
              <input
                type="radio"
                name="time"
                value={option.value}
                checked={time === option}
                onChange={() => setTime(option)}
                className="peer sr-only"
              />
              <span className={`${choice} h-12`}>{option.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <label className="block">
        <span className="mb-2 block font-medium">
          Notes <span className="font-normal text-ink-3">(optional)</span>
        </span>
        <textarea
          name="notes"
          rows={3}
          maxLength={500}
          placeholder="Anything they should know beforehand?"
          className="field resize-none"
        />
      </label>

      <div>
        <p aria-live="polite" className="mb-3 leading-relaxed text-ink-2">
          {formatDay(day, { weekday: "long", month: "long", day: "numeric" })} at {time.label}
        </p>
        <SubmitButton label={takesPayment ? "Continue to payment" : "Book this session"} />
        <p className="mt-3 text-center text-sm text-ink-3">
          {takesPayment
            ? "Payment is handled by Stripe."
            : "Online payment is off, so you won’t be charged."}
        </p>
      </div>
    </form>
  );
}

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn btn-mint min-h-12 w-full">
      {pending ? "Saving your session…" : label}
      {!pending && <Icon name="arrowRight" size={18} />}
    </button>
  );
}
