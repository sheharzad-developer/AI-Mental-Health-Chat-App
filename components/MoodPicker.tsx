import { MOODS, type Mood } from "@/lib/moods";

export function MoodTrace({ trace, className = "" }: { trace: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 44 20"
      width="33"
      height="15"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={`shrink-0 ${className}`}
    >
      <path d={trace} />
    </svg>
  );
}

export function MoodPicker({
  selected = null,
  onPick,
  onPreview,
  onScene = false,
  disabled = false,
}: {
  selected?: string | null;
  onPick: (mood: Mood) => void;
  /** Called with a mood on hover or focus, and with null on leaving. */
  onPreview?: (mood: Mood | null) => void;
  /** Sits straight on the landscape rather than on a panel. */
  onScene?: boolean;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="How your mind feels">
      {MOODS.map((mood) => (
        <button
          key={mood.key}
          type="button"
          disabled={disabled}
          aria-pressed={selected === mood.key}
          onClick={() => onPick(mood)}
          onPointerEnter={(e) => e.pointerType === "mouse" && onPreview?.(mood)}
          onPointerLeave={() => onPreview?.(null)}
          onFocus={() => onPreview?.(mood)}
          onBlur={() => onPreview?.(null)}
          className={`btn px-4 text-ink hover:bg-mint hover:text-on-mint aria-pressed:bg-ink aria-pressed:text-paper ${
            onScene ? "bg-paper dark:bg-wash-strong" : "bg-wash-strong"
          }`}
        >
          <MoodTrace trace={mood.trace} className="hidden sm:block" />
          {mood.label}
        </button>
      ))}
    </div>
  );
}
