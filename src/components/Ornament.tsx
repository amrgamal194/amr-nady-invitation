import { motion } from 'framer-motion';

/**
 * "Two worlds, one thread": a code bracket (Amr) and a flask curve (Nady)
 * drawn as fine gold hairlines that converge on a single heart.
 */
export default function Ornament({ animate = true, className = '' }: { animate?: boolean; className?: string }) {
  // Framer Motion's SVG prop typings reject `pathLength` inside `initial`, so this helper is typed loosely.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const draw = (delay: number): Record<string, any> =>
    animate
      ? {
          initial: { pathLength: 0, opacity: 0 },
          whileInView: { pathLength: 1, opacity: 1 },
          viewport: { once: true },
          transition: { duration: 1.8, delay, ease: [0.65, 0, 0.35, 1] as const },
        }
      : {};

  return (
    <svg
      className={`ornament ${className}`}
      viewBox="0 0 320 96"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* Amr: angled code brackets */}
      <motion.path d="M 62 24 L 44 48 L 62 72" {...draw(0.2)} />
      <motion.path d="M 80 40 L 72 56" opacity="0.55" {...draw(0.6)} />

      {/* Nady: a slim flask curve */}
      <motion.path d="M 258 24 L 258 40 Q 258 46 266 54 Q 280 68 276 76 Q 272 84 260 84 Q 248 84 244 76 Q 240 68 254 54 Q 262 46 262 40 L 262 24" {...draw(0.4)} />
      <motion.path d="M 252 24 L 268 24" {...draw(0.7)} />

      {/* Dotted thread joining the two worlds */}
      <motion.path d="M 88 48 C 120 20, 200 76, 232 48" strokeDasharray="2 5" {...draw(0.9)} />

      {/* Heart at the meeting point */}
      <motion.path
        className="ornament-heart"
        d="M 160 66 C 148 58, 140 52, 140 44 C 140 37, 146 32, 152 32 C 156 32, 159 34, 160 37 C 161 34, 164 32, 168 32 C 174 32, 180 37, 180 44 C 180 52, 172 58, 160 66 Z"
        fill="currentColor"
        fillOpacity="0.12"
        {...draw(1.1)}
      />
    </svg>
  );
}
