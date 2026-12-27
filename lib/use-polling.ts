import { useEffect, useState } from "react";

const EVERY_MS = 2_000;
const LONGEST_MS = 30_000;

export type Connection = "connecting" | "live" | "offline";

/**
 * Runs `check` every couple of seconds while the page is on screen. When it
 * fails it waits longer each time, and it picks up again by itself.
 */
export function usePolling(check: () => Promise<void>): Connection {
  const [connection, setConnection] = useState<Connection>("connecting");

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let running = false;
    let stopped = false;
    let failures = 0;

    const run = async () => {
      if (running) return;
      running = true;
      clearTimeout(timer);
      try {
        await check();
        failures = 0;
      } catch {
        failures += 1;
      }
      running = false;
      if (stopped) return;
      // One failure is often a blip, not worth mentioning.
      if (failures === 0) setConnection("live");
      else if (failures > 1) setConnection("offline");
      if (!document.hidden) {
        timer = setTimeout(run, Math.min(EVERY_MS * 2 ** failures, LONGEST_MS));
      }
    };

    const onVisibility = () => {
      if (document.hidden) clearTimeout(timer);
      else void run();
    };

    void run();
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("online", run);
    return () => {
      stopped = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("online", run);
    };
  }, [check]);

  return connection;
}
