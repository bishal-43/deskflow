import { useEffect, useState } from "react";

const TICK_INTERVAL_MS = 60_000; // re-render every minute

/**
 * useLiveSla
 *
 * Returns a monotonically-increasing tick counter that increments
 * every minute. Consuming components include this in their render so
 * that SLA countdowns stay current without a full page reload.
 *
 * Usage: just call the hook — any component that reads it will
 * automatically re-render each minute, causing `formatSlaCountdown`
 * to recompute against the current time.
 *
 * @returns {number} tick - current minute counter (starts at 0)
 *
 * @example
 * useLiveSla(); // call in your component; SLA renders stay live
 */
export function useLiveSla() {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), TICK_INTERVAL_MS);
    return () => clearInterval(id);
  }, []);

  return tick;
}
