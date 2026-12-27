const DAY = 86_400_000;

/** Whole days since the epoch for a date, in local time or UTC. */
function dayNumber(date: Date, local: boolean): number {
  return local
    ? Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY
    : Math.floor(date.getTime() / DAY);
}

function dayLabel(daysAgo: number): string {
  if (daysAgo <= 0) return "Today";
  if (daysAgo === 1) return "Yesterday";
  if (daysAgo < 7) return "Last 7 days";
  if (daysAgo < 30) return "Last 30 days";
  return "Older";
}

/** Like dayLabel, but names the day itself once it's further back. */
export function exactDayLabel(daysAgo: number, date: Date, local: boolean): string {
  if (daysAgo <= 1) return dayLabel(daysAgo);
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: local ? undefined : "UTC",
  });
}

/** Groups date-ordered items under "Today", "Yesterday" and so on. */
export function groupByDay<T>(
  items: T[],
  dateOf: (item: T) => string,
  now: string,
  local: boolean,
  labelOf: (daysAgo: number, date: Date, local: boolean) => string = dayLabel,
): { label: string; items: T[] }[] {
  const today = dayNumber(new Date(now), local);
  const groups: { label: string; items: T[] }[] = [];
  for (const item of items) {
    const date = new Date(dateOf(item));
    const label = labelOf(today - dayNumber(date, local), date, local);
    const last = groups[groups.length - 1];
    if (last?.label === label) last.items.push(item);
    else groups.push({ label, items: [item] });
  }
  return groups;
}

/** Separates what is still to come from what has passed, soonest and latest first. */
export function splitByNow<T>(items: T[], dateOf: (item: T) => string): { upcoming: T[]; past: T[] } {
  const now = Date.now();
  const time = (item: T) => new Date(dateOf(item)).getTime();
  return {
    upcoming: items.filter((i) => time(i) >= now).sort((a, b) => time(a) - time(b)),
    past: items.filter((i) => time(i) < now).sort((a, b) => time(b) - time(a)),
  };
}

/** "today", "tomorrow", "in 5 days", "in 3 weeks". */
export function untilDay(date: Date): string {
  const days = dayNumber(date, true) - dayNumber(new Date(), true);
  if (days <= 0) return "today";
  if (days === 1) return "tomorrow";
  if (days < 14) return `in ${days} days`;
  return `in ${Math.round(days / 7)} weeks`;
}

/*
 * Calendar days as YYYY-MM-DD. The maths and the formatting both stay in UTC, so
 * a day can't shift with the visitor's time zone or differ between the server
 * and the browser.
 */
export function addDays(day: string, count: number): string {
  return new Date(Date.parse(`${day}T00:00:00Z`) + count * DAY).toISOString().slice(0, 10);
}

export function tomorrow(): string {
  return addDays(new Date().toISOString().slice(0, 10), 1);
}

export function formatDay(day: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("en-US", { ...options, timeZone: "UTC" }).format(
    new Date(`${day}T00:00:00Z`),
  );
}
