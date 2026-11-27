import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { invitation } from '../content';
import { playChime } from '../audio';
import { DUR, EASE_IN_OUT, EASE_OUT } from '../motion';
import SoundToggle from './SoundToggle';
import { Heart } from './Illustrations';

type Stage = 'closed' | 'opening' | 'revealed' | 'leaving';

interface Props {
  onOpen: () => void;
  soundOn: boolean;
  onToggleSound: () => void;
  /** Called on the envelope tap; returns whether music is playing. */
  onEnvelopeTap: () => boolean;
}

/** Burst of gold motes radiating from the envelope when it opens. */
function Burst({ active, reduce }: { active: boolean; reduce: boolean | null }) {
  const motes = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => {
        const angle = (i / 22) * Math.PI * 2 + (i % 3) * 0.2;
        const dist = 120 + ((i * 47) % 90);
        return { id: i, x: Math.cos(angle) * dist, y: Math.sin(angle) * dist * 0.8, size: 2 + (i % 4), delay: (i % 5) * 0.04 };
      }),
    [],
  );
  if (reduce || !active) return null;
  return (
    <div className="burst" aria-hidden="true">
      {motes.map((m) => (
        <motion.span
          key={m.id}
          className="mote"
          style={{ width: m.size, height: m.size }}
          initial={{ x: 0, y: 0, opacity: 0, scale: 0.4 }}
          animate={{ x: m.x, y: m.y, opacity: [0, 1, 0], scale: [0.4, 1.2, 0.6] }}
          transition={{ duration: 2.2, delay: m.delay, ease: EASE_OUT }}
        />
      ))}
    </div>
  );
}

export default function Opening({ onOpen, soundOn, onToggleSound, onEnvelopeTap }: Props) {
  const reduce = useReducedMotion();
  const [stage, setStage] = useState<Stage>('closed');
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);

  const later = (ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const handleOpenEnvelope = () => {
    if (stage !== 'closed') return;
    setStage('opening');
    if (onEnvelopeTap()) playChime();
    later(reduce ? 0 : 1900, () => setStage('revealed'));
  };

  const handleEnter = () => {
    if (stage !== 'revealed') return;
    setStage('leaving');
    later(reduce ? 0 : 900, onOpen);
  };

  const isClosed = stage === 'closed';
  const isOpening = stage === 'opening';
  const showEnvelope = stage === 'closed' || stage === 'opening';
  const showReveal = stage === 'revealed' || stage === 'leaving';

  const rise = (delay: number, y = 10) => ({
    initial: { opacity: 0, y: reduce ? 0 : y },
    animate: { opacity: 1, y: 0 },
    transition: { duration: DUR.base, delay, ease: EASE_OUT },
  });

  return (
    <motion.div
      className="opening"
      exit={{ opacity: 0, y: reduce ? 0 : '-100%', transition: { duration: 1.1, ease: EASE_IN_OUT } }}
      role="dialog"
      aria-modal="true"
      aria-label={invitation.revealTitle}
    >
      <div className="opening-glow" aria-hidden="true" />
      <SoundToggle on={soundOn} onToggle={onToggleSound} />

      {/* Stage 1 and 2: the envelope */}
      {showEnvelope && (
        <motion.div
          className="envelope-stage"
          initial={{ opacity: 0, y: reduce ? 0 : 20 }}
          animate={{ opacity: isOpening ? 0 : 1, y: isOpening ? -40 : 0, scale: isOpening ? 1.05 : 1 }}
          transition={{ duration: isOpening ? 1.3 : DUR.slow, ease: EASE_OUT, delay: isOpening ? 0.6 : 0.2 }}
        >
          <p className="opening-lead">
            {invitation.envelopeLead} <Heart className="inline-heart" />
          </p>

          <button type="button" className="envelope-button" onClick={handleOpenEnvelope} disabled={!isClosed} aria-label="افتح الدعوة">
            <div className="envelope">
              <motion.div
                className="envelope-card"
                initial={{ y: 0 }}
                animate={{ y: isOpening ? '-78%' : 0 }}
                transition={{ duration: 1.6, delay: 0.7, ease: EASE_OUT }}
              >
                <span className="envelope-card-line" />
                <span className="envelope-card-mono">ع ✦ ن</span>
              </motion.div>

              <div className="envelope-back" />
              <div className="envelope-front" />

              <motion.div
                className="envelope-flap"
                initial={{ rotateX: 0 }}
                animate={{ rotateX: isOpening ? 180 : 0 }}
                transition={{ duration: 1.1, ease: EASE_IN_OUT }}
                style={{ zIndex: isOpening ? 0 : 4 }}
              />

              <motion.div
                className="envelope-seal"
                animate={{ scale: isOpening ? 0.2 : 1, opacity: isOpening ? 0 : 1 }}
                transition={{ duration: DUR.fast, ease: EASE_IN_OUT }}
                style={{ zIndex: 5 }}
              >
                <Heart />
              </motion.div>
            </div>
          </button>

          {isClosed && (
            <motion.p
              className="opening-cta"
              animate={reduce ? undefined : { opacity: [0.45, 1, 0.45] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            >
              {invitation.envelopeCta}
            </motion.p>
          )}
        </motion.div>
      )}

      <Burst active={isOpening} reduce={reduce} />

      {/* Stage 3: the big reveal */}
      {showReveal && (
        <motion.div
          className="reveal-stage"
          initial={{ opacity: 0 }}
          animate={{ opacity: stage === 'leaving' ? 0 : 1, scale: stage === 'leaving' ? 1.04 : 1 }}
          transition={{ duration: 0.9, ease: EASE_OUT }}
        >
          <motion.p className="reveal-opening" {...rise(0, 14)}>
            {invitation.opening}
          </motion.p>

          <motion.h1
            className="reveal-names"
            initial={{ opacity: 0, scale: reduce ? 1 : 0.94, filter: reduce ? 'none' : 'blur(10px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            transition={{ duration: 1.8, delay: 0.4, ease: EASE_OUT }}
          >
            <span>{invitation.couple.groom.name}</span>
            <span className="amp" aria-hidden="true">
              &amp;
            </span>
            <span className="sr-only">و</span>
            <span>{invitation.couple.bride.name}</span>
          </motion.h1>

          <motion.div
            className="gold-rule"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.2, delay: 1.2, ease: EASE_IN_OUT }}
          />

          <motion.p className="reveal-title" {...rise(1.6)}>
            {invitation.revealTitle}
          </motion.p>

          <motion.button
            type="button"
            className="btn btn-primary"
            onClick={handleEnter}
            disabled={stage !== 'revealed'}
            {...rise(2.2)}
            whileTap={{ scale: 0.97 }}
          >
            <span className="btn-ring" aria-hidden="true" />
            <span>{invitation.enterButton}</span>
          </motion.button>
        </motion.div>
      )}
    </motion.div>
  );
}
