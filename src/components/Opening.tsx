import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { invitation } from '../content';
import { playChime } from '../audio';
import { DUR, EASE_IN_OUT, EASE_OUT } from '../motion';
import SoundToggle from './SoundToggle';
import { Heart } from './Illustrations';
import { Sparkles, TapHint, type SparkleSpot } from './Decor';

/**
 * Screen 1: a floating 3D envelope sealed with Amr & Nady's wax seal.
 * Tap sequence (one continuous shot):
 *   seal cracks + gold burst → flap swings open in 3D → card rises out →
 *   envelope sinks while the card zooms toward the viewer into a bloom of ivory light,
 *   which dissolves straight into the hero.
 */

type Stage = 'closed' | 'opening' | 'zooming';

interface Props {
  onOpen: () => void;
  soundOn: boolean;
  onToggleSound: () => void;
  /** Called on the envelope tap; returns whether music is playing. */
  onEnvelopeTap: () => boolean;
}

// Timeline after the tap (ms).
const T = { flap: 250, card: 1050, zoom: 2050, reveal: 2650 };

const SPARKLE_SPOTS: SparkleSpot[] = [
  { x: 14, y: 22, size: 12, delay: 0.2 },
  { x: 82, y: 18, size: 16, delay: 1.1 },
  { x: 90, y: 46, size: 10, delay: 2.0 },
  { x: 8, y: 58, size: 14, delay: 0.7 },
  { x: 24, y: 80, size: 10, delay: 1.6 },
  { x: 76, y: 78, size: 13, delay: 0.4 },
  { x: 50, y: 12, size: 9, delay: 2.4 },
];

/** Gold motes and tiny stars radiating from the seal when it cracks. */
function Burst({ active }: { active: boolean }) {
  const motes = useMemo(
    () =>
      Array.from({ length: 30 }, (_, i) => {
        const angle = (i / 30) * Math.PI * 2 + (i % 3) * 0.17;
        const dist = 110 + ((i * 47) % 120);
        return { id: i, x: Math.cos(angle) * dist, y: Math.sin(angle) * dist * 0.85, size: 2 + (i % 4) * 1.3, delay: (i % 6) * 0.03, star: i % 4 === 0 };
      }),
    [],
  );
  if (!active) return null;
  return (
    <div className="burst" aria-hidden="true">
      {motes.map((m) =>
        m.star ? (
          <motion.svg
            key={m.id}
            className="burst-star"
            viewBox="-7 -7 14 14"
            style={{ width: m.size * 3, height: m.size * 3 }}
            initial={{ x: 0, y: 0, opacity: 0, scale: 0.2, rotate: 0 }}
            animate={{ x: m.x, y: m.y, opacity: [0, 1, 0], scale: [0.2, 1, 0.4], rotate: 120 }}
            transition={{ duration: 1.9, delay: m.delay, ease: EASE_OUT }}
          >
            <path d="M0 -6 Q0.9 -0.9 6 0 Q0.9 0.9 0 6 Q-0.9 0.9 -6 0 Q-0.9 -0.9 0 -6 Z" fill="currentColor" />
          </motion.svg>
        ) : (
          <motion.span
            key={m.id}
            className="mote"
            style={{ width: m.size, height: m.size }}
            initial={{ x: 0, y: 0, opacity: 0, scale: 0.4 }}
            animate={{ x: m.x, y: m.y, opacity: [0, 1, 0], scale: [0.4, 1.2, 0.6] }}
            transition={{ duration: 2, delay: m.delay, ease: EASE_OUT }}
          />
        ),
      )}
    </div>
  );
}

export default function Opening({ onOpen, soundOn, onToggleSound, onEnvelopeTap }: Props) {
  const reduce = useReducedMotion();
  const [stage, setStage] = useState<Stage>('closed');
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);
  const later = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));

  // Pointer / finger tilt, smoothed with springs.
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const rotateX = useSpring(tiltX, { stiffness: 120, damping: 14 });
  const rotateY = useSpring(tiltY, { stiffness: 120, damping: 14 });

  const handleMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (reduce || stage !== 'closed') return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    tiltY.set(px * 18);
    tiltX.set(-py * 14);
  };
  const resetTilt = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  const handleOpen = () => {
    if (stage !== 'closed') return;
    resetTilt();
    if (onEnvelopeTap()) playChime();
    if (reduce) {
      onOpen();
      return;
    }
    setStage('opening');
    later(T.zoom, () => setStage('zooming'));
    later(T.reveal, onOpen);
  };

  const opening = stage !== 'closed';
  const zooming = stage === 'zooming';

  return (
    <motion.div
      className="opening"
      exit={{ opacity: 0, transition: { duration: 0.9, ease: EASE_IN_OUT } }}
      role="dialog"
      aria-modal="true"
      aria-label={invitation.revealTitle}
    >
      {/* Layered light: warm spotlight behind the envelope */}
      <div className="opening-glow" aria-hidden="true" />
      <Sparkles spots={SPARKLE_SPOTS} className="opening-sparkles" />
      <SoundToggle on={soundOn} onToggle={onToggleSound} />

      <div className="envelope-stage">
        <motion.p
          className="opening-lead"
          initial={{ opacity: 0, y: reduce ? 0 : 12 }}
          animate={{ opacity: opening ? 0 : 1, y: 0 }}
          transition={{ duration: opening ? 0.5 : DUR.base, delay: opening ? 0 : 0.3, ease: EASE_OUT }}
        >
          {invitation.envelopeLead} <Heart className="inline-heart" />
        </motion.p>

        <div className="envelope-scene">
          {/* Idle float (outer) + pointer tilt (inner) */}
          <motion.div
            className="envelope-float"
            initial={{ opacity: 0, y: reduce ? 0 : 40, scale: reduce ? 1 : 0.9 }}
            animate={
              zooming
                ? { opacity: 1, y: 0, scale: 1 }
                : opening || reduce
                  ? { opacity: 1, y: 0, scale: 1 }
                  : { opacity: 1, scale: 1, y: [0, -10, 0], rotateZ: [-1, 1, -1] }
            }
            transition={
              opening || reduce
                ? { duration: 0.6, ease: EASE_OUT }
                : {
                    opacity: { duration: 1.2, delay: 0.5 },
                    scale: { duration: 1.2, delay: 0.5, ease: EASE_OUT },
                    y: { duration: 4.2, repeat: Infinity, ease: 'easeInOut', delay: 1.6 },
                    rotateZ: { duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 1.6 },
                  }
            }
          >
            <motion.button
              type="button"
              className="envelope-button"
              onClick={handleOpen}
              onPointerMove={handleMove}
              onPointerLeave={resetTilt}
              disabled={opening}
              aria-label="افتح الدعوة"
              whileTap={opening || reduce ? undefined : { scale: 0.97 }}
            >
              <motion.div className="envelope3d" style={{ rotateX, rotateY }}>
                <div className="env-back" />

                {/* The card inside: rises out, then zooms toward the viewer */}
                <motion.div
                  className="env-card"
                  style={{ z: 1 }}
                  initial={false}
                  animate={
                    zooming
                      ? { y: '-62%', scale: 3.2, opacity: 0 }
                      : opening
                        ? { y: '-62%', scale: 1, opacity: 1 }
                        : { y: '0%', scale: 1, opacity: 1 }
                  }
                  transition={
                    zooming
                      ? { duration: 0.9, ease: [0.55, 0, 0.75, 0.3], opacity: { duration: 0.9, delay: 0.25 } }
                      : { duration: 1.1, delay: opening ? T.card / 1000 : 0, ease: EASE_OUT }
                  }
                >
                  <svg className="env-card-arch" viewBox="0 0 100 120" aria-hidden="true">
                    <path d="M8 116 V44 C8 26 30 12 50 4 C70 12 92 26 92 44 V116 Z" fill="none" stroke="#D6B779" strokeWidth="1.2" />
                  </svg>
                  <span className="env-card-names">
                    {invitation.couple.groom.name} <span className="amp">&amp;</span> {invitation.couple.bride.name}
                  </span>
                </motion.div>

                <div className="env-front" />

                {/* Flap: outer face + patterned lining, swings back past the card */}
                <motion.div
                  className="env-flap"
                  initial={false}
                  animate={opening ? { rotateX: 180, z: [3, 3, -2] } : { rotateX: 0, z: 3 }}
                  transition={{ duration: 1.1, delay: opening ? T.flap / 1000 : 0, ease: EASE_IN_OUT, z: { duration: 1.1, delay: T.flap / 1000, times: [0, 0.5, 1] } }}
                >
                  <div className="env-flap-face env-flap-outer">
                    <svg className="env-flap-edge" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                      <path d="M0.5 0.5 L50 99 L99.5 0.5" fill="none" stroke="#C9A764" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
                    </svg>
                  </div>
                  <div className="env-flap-face env-flap-inner" />
                </motion.div>

                {/* Wax seal with Amr & Nady's initials: cracks into two halves */}
                <div className={`env-seal ${opening ? 'is-cracked' : ''}`} aria-hidden="true">
                  {(['start', 'end'] as const).map((half) => (
                    <motion.div
                      key={half}
                      className={`env-seal-half env-seal-${half}`}
                      initial={false}
                      animate={
                        opening
                          ? { x: half === 'start' ? 16 : -16, y: 34, rotate: half === 'start' ? 28 : -28, opacity: 0 }
                          : { x: 0, y: 0, rotate: 0, opacity: 1 }
                      }
                      transition={{ duration: 0.7, ease: [0.4, 0, 0.8, 0.4] }}
                    >
                      <span className="env-seal-mark">
                        ع<Heart className="env-seal-heart" />ن
                      </span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </motion.button>
          </motion.div>

          {/* Soft ground shadow that breathes with the float */}
          <motion.div
            className="envelope-shadow"
            aria-hidden="true"
            animate={reduce || opening ? { opacity: zooming ? 0 : 0.8, scaleX: 1 } : { opacity: [0.85, 0.55, 0.85], scaleX: [1, 0.86, 1] }}
            transition={reduce || opening ? { duration: 0.6 } : { duration: 4.2, repeat: Infinity, ease: 'easeInOut', delay: 1.6 }}
          />

          {!opening && <TapHint className="envelope-tap-hint" />}
        </div>

        <motion.p
          className="opening-cta"
          initial={{ opacity: 0 }}
          animate={opening ? { opacity: 0 } : reduce ? { opacity: 1 } : { opacity: [0.5, 1, 0.5] }}
          transition={opening ? { duration: 0.4 } : { duration: 2.4, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
        >
          {invitation.envelopeCta}
        </motion.p>
      </div>

      <Burst active={opening && !reduce} />

      {/* Bloom of ivory light: the card "becomes" the hero */}
      <motion.div
        className="opening-bloom"
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.2 }}
        animate={zooming ? { opacity: 1, scale: 7 } : { opacity: 0, scale: 0.2 }}
        transition={{ duration: 0.9, ease: [0.4, 0, 0.2, 1] }}
      />
    </motion.div>
  );
}
