import { useRef, type ReactNode, type PointerEvent } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';

interface Props {
  children: ReactNode;
  className?: string;
  /** Maximum tilt in degrees. */
  max?: number;
}

/**
 * Card with a pointer-driven 3D tilt and a moving light sheen.
 * Touch devices get a gentle press-in instead, because there is no hover.
 */
export default function TiltCard({ children, className = '', max = 9 }: Props) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const sx = useSpring(px, { stiffness: 180, damping: 18, mass: 0.6 });
  const sy = useSpring(py, { stiffness: 180, damping: 18, mass: 0.6 });

  const rotateY = useTransform(sx, [0, 1], [-max, max]);
  const rotateX = useTransform(sy, [0, 1], [max, -max]);
  const glare = useTransform([sx, sy], ([x, y]: number[]) => {
    const gx = Math.round(x * 100);
    const gy = Math.round(y * 100);
    return `radial-gradient(circle at ${gx}% ${gy}%, rgba(255,246,220,0.55), transparent 55%)`;
  });

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== 'mouse' || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };

  const reset = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <motion.div
      ref={ref}
      className={`tilt ${className}`}
      style={{ rotateX: reduce ? 0 : rotateX, rotateY: reduce ? 0 : rotateY, transformPerspective: 900 }}
      onPointerMove={handleMove}
      onPointerLeave={reset}
      onPointerCancel={reset}
      whileTap={reduce ? undefined : { scale: 0.985 }}
    >
      <div className="tilt-inner">{children}</div>
      {!reduce && (
        <motion.span
          className="tilt-glare"
          aria-hidden="true"
          style={{ background: glare }}
        />
      )}
    </motion.div>
  );
}
