/**
 * The heart fills about a third of the logo file, which leaves it unreadable at
 * icon size. Scaling inside a clipped tile keeps the original artwork.
 */
export function Logo({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <span className={`block shrink-0 overflow-hidden rounded-[28%] ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logos/Logo.svg" alt="" className="h-full w-full scale-[1.42]" />
    </span>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 text-lg font-medium tracking-tight ${className}`}>
      <Logo />
      AuraAi
    </span>
  );
}
