import { motion, useReducedMotion } from 'framer-motion';
import { EASE_OUT } from '../motion';
import { Heart } from './Illustrations';

// Deterministic values so layout is stable between renders.
const PETALS = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  left: (i * 29) % 100,
  size: 8 + (i % 4) * 3,
  delay: (i * 1.3) % 9,
  duration: 12 + (i % 5) * 2.5,
  sway: ((i % 3) - 1) * 60,
  spin: 180 + (i % 3) * 120,
}));

const HEARTS = Array.from({ length: 7 }, (_, i) => ({
  id: i,
  left: (i * 41 + 13) % 100,
  size: 10 + (i % 3) * 4,
  delay: (i * 2.1) % 10,
  duration: 16 + (i % 4) * 3,
}));

/** Soft petals drifting down and gentle hearts rising. Hidden for reduced motion. */
export default function Petals() {
  const reduce = useReducedMotion();
  if (reduce) return null;

  return (
    <div className="petals" aria-hidden="true">
      {PETALS.map((p) => (
        <motion.span
          key={`p${p.id}`}
          className="petal"
          style={{ left: `${p.left}%`, width: p.size, height: p.size * 1.4 }}
          initial={{ y: -60, opacity: 0 }}
          animate={{ y: '115vh', x: [0, p.sway, 0, -p.sway], rotate: p.spin, opacity: [0, 0.9, 0.9, 0] }}
          transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'linear' }}
        />
      ))}
      {HEARTS.map((h) => (
        <motion.span
          key={`h${h.id}`}
          className="float-heart"
          style={{ left: `${h.left}%`, width: h.size, height: h.size }}
          initial={{ y: '110vh', opacity: 0 }}
          animate={{ y: '-10vh', x: [0, 14, -10, 0], opacity: [0, 0.5, 0.5, 0] }}
          transition={{ duration: h.duration, delay: h.delay, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Heart />
        </motion.span>
      ))}
    </div>
  );
}

/** Small heart burst spawned at a point, used when a name is tapped. */
export function HeartBurst({ x, y }: { x: number; y: number }) {
  const hearts = Array.from({ length: 7 }, (_, i) => {
    const a = (i / 7) * Math.PI * 2;
    return { id: i, dx: Math.cos(a) * 70, dy: Math.sin(a) * 70 - 30 };
  });
  return (
    <div className="heart-burst" style={{ left: x, top: y }} aria-hidden="true">
      {hearts.map((h) => (
        <motion.span
          key={h.id}
          className="burst-heart"
          initial={{ x: 0, y: 0, opacity: 1, scale: 0.4 }}
          animate={{ x: h.dx, y: h.dy, opacity: 0, scale: 1.1 }}
          transition={{ duration: 1.1, ease: EASE_OUT }}
        >
          <Heart />
        </motion.span>
      ))}
    </div>
  );
}
