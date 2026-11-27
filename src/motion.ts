/**
 * Shared motion tokens so every section moves with the same rhythm.
 */
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;
export const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const;

export const DUR = {
  fast: 0.5,
  base: 1,
  slow: 1.4,
  draw: 2,
} as const;

/**
 * Stroke-drawing animation for SVG shapes, started by a parent "in view" flag.
 * Framer Motion's SVG typings reject `pathLength` in these objects, so the return type is loose.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function drawProps(active: boolean, delay: number, duration: number = DUR.draw): Record<string, any> {
  return {
    initial: { pathLength: 0, opacity: 0 },
    animate: active ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 },
    transition: {
      pathLength: { duration, delay, ease: EASE_IN_OUT },
      opacity: { duration: 0.3, delay },
    },
  };
}
