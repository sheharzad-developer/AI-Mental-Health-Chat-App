import type { Metadata, Viewport } from "next";
import { Geologica } from "next/font/google";
import "./globals.css";

// Geologica has a "sharpness" axis. The landing headline uses it to soften as
// the scene behind it settles.
const geologica = Geologica({
  variable: "--font-geologica",
  subsets: ["latin"],
  axes: ["SHRP"],
});

const description =
  "A calm, supportive space for everyday emotional well-being, not a substitute for professional care.";

// Where the app is served from, so shared links can find their preview image.
// Vercel fills this in by itself when neither variable is set.
const siteUrl = process.env.AUTH_URL ?? process.env.NEXTAUTH_URL;

export const metadata: Metadata = {
  metadataBase: siteUrl && URL.canParse(siteUrl) ? new URL(new URL(siteUrl).origin) : undefined,
  title: {
    default: "AuraAi — Calm space for your mind",
    template: "%s · AuraAi",
  },
  description,
  applicationName: "AuraAi",
  appleWebApp: {
    capable: true,
    title: "AuraAi",
    statusBarStyle: "default",
  },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    type: "website",
    siteName: "AuraAi",
    title: "A calm space to share what you’re feeling",
    description,
  },
  twitter: {
    card: "summary_large_image",
  },
  // Icons are auto-discovered from app/favicon.ico, app/icon.svg, and
  // app/apple-icon.png via Next.js's file-based metadata convention.
  // SVG is preferred by modern browsers; favicon.ico is the fallback.
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#061b15" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geologica.variable} h-full min-h-dvh antialiased`}
    >
      <body className="flex min-h-dvh flex-col font-sans selection:bg-mint selection:text-on-mint">
        {children}
      </body>
    </html>
  );
}
