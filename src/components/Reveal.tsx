import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { DUR, EASE_OUT } from '../motion';

/** Fades and rises a block into view once when it scrolls into the viewport. */
export default function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: reduce ? 0 : 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: DUR.base, delay, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  );
}
