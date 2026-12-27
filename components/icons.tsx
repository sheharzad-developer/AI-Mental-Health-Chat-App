import type { SVGProps } from "react";

const PATHS = {
  chat: <path d="M20 11.5a7.5 7.5 0 0 1-10.9 6.7L4 20l1.8-5.1A7.5 7.5 0 1 1 20 11.5Z" />,
  therapist: (
    <>
      <circle cx="12" cy="8" r="3.75" />
      <path d="M4.5 20c.6-3.9 3.6-6 7.5-6s6.9 2.1 7.5 6" />
    </>
  ),
  community: (
    <>
      <circle cx="9" cy="8.5" r="3.25" />
      <path d="M2.75 19.5c.5-3.5 2.9-5.25 6.25-5.25s5.75 1.75 6.25 5.25M15.5 5.5a3.25 3.25 0 0 1 0 6M17.75 14.6c2 .6 3.2 2.2 3.5 4.9" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.75" y="5" width="16.5" height="15" rx="3" />
      <path d="M3.75 10h16.5M8 2.75V6.5M16 2.75V6.5" />
    </>
  ),
  star: <path d="m12 3.5 2.6 5.3 5.9.9-4.25 4.1 1 5.8L12 16.9l-5.25 2.7 1-5.8L3.5 9.7l5.9-.9L12 3.5Z" />,
  signOut: <path d="M10 20H6.5A2.5 2.5 0 0 1 4 17.5v-11A2.5 2.5 0 0 1 6.5 4H10M15.5 16.5 20 12l-4.5-4.5M20 12H9.5" />,
  plus: <path d="M12 5v14M5 12h14" />,
  trash: <path d="M4.5 7h15M9.5 7V5.5A1.5 1.5 0 0 1 11 4h2a1.5 1.5 0 0 1 1.5 1.5V7M18 7l-.8 11.1a2 2 0 0 1-2 1.9H8.8a2 2 0 0 1-2-1.9L6 7" />,
  menu: <path d="M4 8h16M4 16h11" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  arrowRight: <path d="M5 12h14M13 6l6 6-6 6" />,
  arrowLeft: <path d="M19 12H5M11 6l-6 6 6 6" />,
  arrowUp: <path d="M12 19V5M6 11l6-6 6 6" />,
  arrowDown: <path d="M12 5v14M6 13l6 6 6-6" />,
  reply: <path d="M9 7 4.5 11.5 9 16M4.5 11.5H14a5.5 5.5 0 0 1 5.5 5.5v1.5" />,
  breath: <path d="M3 9.5h10.5a2.75 2.75 0 1 0-2.6-3.6M3 14.5h14.75a2.5 2.5 0 1 1-2.4 3.2M3 12h5" />,
  phone: <path d="M8.6 4H6a2 2 0 0 0-2 2.2C4.7 13.6 10.4 19.3 17.8 20a2 2 0 0 0 2.2-2v-2.6a1.5 1.5 0 0 0-1.1-1.4l-2.7-.8a1.5 1.5 0 0 0-1.5.4l-.9 1a12.5 12.5 0 0 1-4.4-4.4l1-.9a1.5 1.5 0 0 0 .4-1.5L10 5.1A1.5 1.5 0 0 0 8.6 4Z" />,
  message: <path d="M5.5 5h13A2.5 2.5 0 0 1 21 7.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 3.5V17h-1A2.5 2.5 0 0 1 3 14.5v-7A2.5 2.5 0 0 1 5.5 5Z" />,
  globe: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.5 2.5 3.5 5.3 3.5 8.5s-1 6-3.5 8.5c-2.5-2.5-3.5-5.3-3.5-8.5s1-6 3.5-8.5Z" />
    </>
  ),
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  minus: <path d="M6 12h12" />,
  heart: <path d="M12 19.5S4 14.8 4 9.25A4.25 4.25 0 0 1 12 7.2a4.25 4.25 0 0 1 8 2.05C20 14.8 12 19.5 12 19.5Z" />,
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({
  name,
  size = 20,
  ...props
}: { name: IconName; size?: number } & Omit<SVGProps<SVGSVGElement>, "name">) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
      className={`shrink-0 ${props.className ?? ""}`}
    >
      {PATHS[name]}
    </svg>
  );
}
