import { motion, useReducedMotion } from 'framer-motion';

/* =========================================================
   Sparkles: four-point gold stars that twinkle in place.
   ========================================================= */

const SPARKLE_PATH = 'M0 -6 Q0.9 -0.9 6 0 Q0.9 0.9 0 6 Q-0.9 0.9 -6 0 Q-0.9 -0.9 0 -6 Z';

export interface SparkleSpot {
  x: number; // percent
  y: number; // percent
  size: number; // px
  delay: number; // s
}

export function Sparkles({ spots, className = '' }: { spots: SparkleSpot[]; className?: string }) {
  const reduce = useReducedMotion();
  if (reduce) return null;
  return (
    <div className={`sparkles ${className}`} aria-hidden="true">
      {spots.map((s, i) => (
        <motion.svg
          key={i}
          className="sparkle"
          viewBox="-7 -7 14 14"
          style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size }}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: [0, 1, 0], scale: [0, 1, 0], rotate: [0, 45, 90] }}
          transition={{ duration: 2.6, delay: s.delay, repeat: Infinity, repeatDelay: 1.4 + (i % 3) * 0.8, ease: 'easeInOut' }}
        >
          <path d={SPARKLE_PATH} fill="currentColor" />
        </motion.svg>
      ))}
    </div>
  );
}

/* =========================================================
   Floral spray: a curved stem with leaves, blossoms and buds.
   Sways gently from its base. `flip` mirrors it.
   ========================================================= */

function Blossom({ x, y, r, rotate = 0 }: { x: number; y: number; r: number; rotate?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="0" cy={-r * 0.62} rx={r * 0.46} ry={r * 0.66} transform={`rotate(${a})`} fill="url(#petal-grad)" stroke="#C58F98" strokeWidth="0.5" />
      ))}
      <circle r={r * 0.26} fill="#D6B779" />
      <circle r={r * 0.11} fill="#713D4B" opacity="0.5" />
    </g>
  );
}

function Leaf({ x, y, rotate, len = 14 }: { x: number; y: number; rotate: number; len?: number }) {
  return (
    <path
      d={`M0 0 Q${len * 0.5} ${-len * 0.42} ${len} 0 Q${len * 0.5} ${len * 0.42} 0 0 Z`}
      transform={`translate(${x} ${y}) rotate(${rotate})`}
      fill="#F3E6C6"
      stroke="#B8975A"
      strokeWidth="0.7"
    />
  );
}

export function FloralSpray({ className = '', flip = false, delay = 0 }: { className?: string; flip?: boolean; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <div className={`floral ${flip ? 'floral-flip' : ''} ${className}`} aria-hidden="true">
      <svg viewBox="0 0 120 120" overflow="visible">
        <defs>
          <radialGradient id="petal-grad" cx="0.5" cy="0.7" r="0.8">
            <stop offset="0" stopColor="#FFF5F3" />
            <stop offset="1" stopColor="#EBCFD1" />
          </radialGradient>
        </defs>
        <motion.g
          style={{ transformOrigin: '6px 116px' }}
          animate={reduce ? undefined : { rotate: [-2.5, 2.5, -2.5] }}
          transition={{ duration: 7, delay, repeat: Infinity, ease: 'easeInOut' }}
        >
          {/* Stem */}
          <path d="M6 116 C 26 92, 40 70, 58 52 S 92 22, 110 10" fill="none" stroke="#B8975A" strokeWidth="1.1" strokeLinecap="round" />
          <path d="M40 74 C 52 72, 64 76, 74 86" fill="none" stroke="#B8975A" strokeWidth="0.9" strokeLinecap="round" />
          {/* Leaves */}
          <Leaf x={22} y={96} rotate={-70} />
          <Leaf x={30} y={86} rotate={10} len={12} />
          <Leaf x={52} y={60} rotate={-80} />
          <Leaf x={62} y={50} rotate={0} len={12} />
          <Leaf x={84} y={30} rotate={-60} len={11} />
          {/* Blossoms and buds */}
          <Blossom x={110} y={10} r={11} rotate={10} />
          <Blossom x={74} y={86} r={9} rotate={-20} />
          <Blossom x={58} y={52} r={6.5} rotate={30} />
          <circle cx="94" cy="24" r="3" fill="#EBCFD1" stroke="#C58F98" strokeWidth="0.5" />
          <circle cx="36" cy="80" r="2.4" fill="#EBCFD1" stroke="#C58F98" strokeWidth="0.5" />
          {/* Gold dew dots */}
          <circle cx="46" cy="64" r="1.2" fill="#D6B779" />
          <circle cx="100" cy="28" r="1" fill="#D6B779" />
        </motion.g>
      </svg>
    </div>
  );
}

/* =========================================================
   Tap hint: an elegant pointing hand with ripple rings.
   ========================================================= */

export function TapHint({ className = '' }: { className?: string }) {
  const reduce = useReducedMotion();
  return (
    <div className={`tap-hint ${className}`} aria-hidden="true">
      {!reduce &&
        [0, 0.6].map((d) => (
          <motion.span
            key={d}
            className="tap-ripple"
            initial={{ scale: 0.3, opacity: 0 }}
            animate={{ scale: [0.3, 1.6], opacity: [0.8, 0] }}
            transition={{ duration: 1.8, delay: d, repeat: Infinity, ease: 'easeOut' }}
          />
        ))}
      <motion.svg
        className="tap-hand"
        viewBox="0 0 36 40"
        animate={reduce ? undefined : { y: [0, -6, 0], scale: [1, 0.94, 1] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path
          d="M12 20 V7.5 C12 6 13 5 14.5 5 C16 5 17 6 17 7.5 V16 V14.5 C17 13.3 18 12.5 19.2 12.5 C20.4 12.5 21.4 13.3 21.4 14.5 V16.5 C21.4 15.3 22.4 14.5 23.6 14.5 C24.8 14.5 25.8 15.3 25.8 16.5 V18 C25.8 16.9 26.7 16.2 27.8 16.2 C28.9 16.2 29.8 17 29.8 18.2 V25 C29.8 31 26 35 20.5 35 H18.5 C15.5 35 13.5 33.8 11.8 31.5 L6.8 24.6 C6 23.5 6.3 22 7.4 21.3 C8.5 20.6 9.9 20.9 10.7 21.9 L12 23.6 Z"
          fill="#FFF9F0"
          stroke="#B8975A"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path d="M17 16 V20 M21.4 16.5 V20.5 M25.8 18 V21.5" stroke="#B8975A" strokeWidth="1" strokeLinecap="round" opacity="0.7" />
      </motion.svg>
    </div>
  );
}
