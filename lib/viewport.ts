import type { Viewport } from "next";

/** For pages that open on the sky, so the browser's own bar continues it. */
export const skyViewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#aeecd6" },
    { media: "(prefers-color-scheme: dark)", color: "#02130f" },
  ],
};
