import { useLayoutEffect, useRef, useState } from 'react';

/**
 * Pointed (Islamic) arch outline, computed in real pixels so stroke drawing stays even at any size.
 * Shared by the hero frame and the verse frame.
 */
export function archPath(w: number, h: number, inset: number): string {
  const l = inset;
  const r = w - inset;
  const t = inset;
  const b = h - inset;
  const cx = w / 2;
  const spring = t + Math.min(w * 0.36, h * 0.26);
  const rise = spring - t;
  return [
    `M${l} ${b}`,
    `L${l} ${spring}`,
    `C${l} ${spring - rise * 0.55} ${cx - (cx - l) * 0.45} ${t + rise * 0.14} ${cx} ${t}`,
    `C${cx + (r - cx) * 0.45} ${t + rise * 0.14} ${r} ${spring - rise * 0.55} ${r} ${spring}`,
    `L${r} ${b}`,
    'Z',
  ].join(' ');
}

/** Tracks an element's full box size (including padding). */
export function useElementSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setSize({ w: el.offsetWidth, h: el.offsetHeight });
    const ro = new ResizeObserver(measure);
    measure();
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}
