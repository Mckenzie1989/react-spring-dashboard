// Observes an element's width with ResizeObserver and writes it to a CSS custom property on
// that element, so the stylesheet can react to size. Angular replica: a small attribute
// directive doing the same with ElementRef + DestroyRef cleanup.

import { useEffect, useRef } from 'react';

export function useResizeCssVar<T extends HTMLElement>(cssVar = '--w') {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const e of entries) el.style.setProperty(cssVar, `${Math.round(e.contentRect.width)}px`);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [cssVar]);
  return ref;
}
