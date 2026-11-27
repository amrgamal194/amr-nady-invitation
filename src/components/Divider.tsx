import { motion, useReducedMotion } from 'framer-motion';
import { EASE_IN_OUT } from '../motion';
import { Star8 } from './Illustrations';

/** Section transition: two gold hairlines that grow toward a small eight-point star. */
export default function Divider() {
  const reduce = useReducedMotion();
  const grow = (origin: 'left' | 'right') => ({
    initial: { scaleX: reduce ? 1 : 0, opacity: 0 },
    whileInView: { scaleX: 1, opacity: 1 },
    viewport: { once: true, margin: '-40px' },
    transition: { duration: 1.2, ease: EASE_IN_OUT },
    style: { transformOrigin: origin },
  });

  return (
    <div className="divider" aria-hidden="true">
      {/* RTL: the first line sits on the right, so it grows from its right edge toward the star. */}
      <motion.span className="divider-line" {...grow('right')} />
      <motion.span
        className="divider-star"
        initial={{ opacity: 0, rotate: reduce ? 0 : -45 }}
        whileInView={{ opacity: 1, rotate: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 1.2, delay: 0.3, ease: EASE_IN_OUT }}
      >
        <Star8 />
      </motion.span>
      <motion.span className="divider-line" {...grow('left')} />
    </div>
  );
}
