// Custom polling hook: calls `load` now and every `intervalMs` (floored at 1000ms), keeps the
// callback in a ref so the timer never goes stale, and cleans up on unmount. This is the exact
// shape the Angular replica turns into a `pollEvery()` service that cleans up via DestroyRef.

import { useEffect, useRef, useState } from 'react';

export function useAutoRefresh<T>(load: () => Promise<T>, intervalMs = 10000) {
  const [data, setData] = useState<T | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const loadRef = useRef(load);
  loadRef.current = load; // always the latest closure, without re-arming the timer

  useEffect(() => {
    let alive = true;
    const tick = async () => {
      const result = await loadRef.current();
      if (alive) { setData(result); setLastRefresh(new Date()); }
    };
    tick();
    const id = setInterval(tick, Math.max(intervalMs, 1000));
    return () => { alive = false; clearInterval(id); };
  }, [intervalMs]);

  return { data, lastRefresh };
}
