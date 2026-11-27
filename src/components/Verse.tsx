import { useLayoutEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { invitation } from '../content';
import { DUR, EASE_IN_OUT, EASE_OUT, drawProps } from '../motion';
import { Star8 } from './Illustrations';

/** Pointed (Islamic) arch outline, computed in real pixels so stroke drawing stays even at any size. */
function archPath(w: number, h: number, inset: number): string {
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

function useElementSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Measure the full box (including padding): the frame is drawn around the padding edge.
    const measure = () => setSize({ w: el.offsetWidth, h: el.offsetHeight });
    const ro = new ResizeObserver(measure);
    measure();
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}

// Deterministic gold motes for this section.
const MOTES = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  left: 6 + ((i * 37) % 88),
  top: 8 + ((i * 53) % 84),
  size: 2 + (i % 3) * 1.2,
  delay: (i % 6) * 0.25,
  float: 10 + (i % 4) * 4,
}));

/**
 * Introductory message, built around the Quranic verse (Hud 88).
 * Sequence: gold motes, the arch frame draws itself, the verse fades in with a soft glow
 * and its reference, the headline is revealed right to left, the couple's names appear,
 * then the closing message fades in.
 */
export default function Verse() {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.3 });
  const [frameRef, { w, h }] = useElementSize<HTMLDivElement>();
  const { verse, couple } = invitation;

  const words = verse.text.split(' ');

  // Timeline (seconds). Reduced motion compresses everything to an immediate, gentle fade.
  const k = reduce ? 0 : 1;
  const T = {
    motes: 0.2 * k,
    frame: 0.6 * k,
    words: 2.0 * k,
    stagger: 0.16 * k,
  };
  const wordsEnd = T.words + words.length * T.stagger + 0.8 * k;
  const T2 = {
    glow: T.words + 0.4 * k,
    ref: wordsEnd - 0.3 * k,
    headline: wordsEnd + 0.4 * k,
    names: wordsEnd + 1.9 * k,
    message: wordsEnd + 2.8 * k,
  };

  // Right-to-left wipe for the headline, matching Arabic reading direction.
  const wipe = (delay: number) => ({
    initial: reduce ? { opacity: 0 } : { opacity: 0, clipPath: 'inset(-25% 0% -25% 100%)' },
    animate: inView ? (reduce ? { opacity: 1 } : { opacity: 1, clipPath: 'inset(-25% 0% -25% 0%)' }) : undefined,
    transition: { duration: reduce ? 0.3 : 1.4, delay, ease: EASE_IN_OUT },
  });

  const fadeUp = (delay: number, y = 12) => ({
    initial: { opacity: 0, y: reduce ? 0 : y },
    animate: inView ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: reduce ? 0.3 : DUR.base, delay, ease: EASE_OUT },
  });

  return (
    <section id="intro" ref={sectionRef} className="verse" aria-labelledby="verse-heading">
      {/* 1. Calm background with a faint geometric pattern */}
      <motion.div
        className="verse-bg"
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: 1 } : undefined}
        transition={{ duration: reduce ? 0.3 : 1.6, ease: EASE_IN_OUT }}
      />

      {/* 2. Slow gold motes */}
      {!reduce && (
        <div className="verse-motes" aria-hidden="true">
          {MOTES.map((m) => (
            <motion.span
              key={m.id}
              className="verse-mote"
              style={{ left: `${m.left}%`, top: `${m.top}%`, width: m.size, height: m.size }}
              initial={{ opacity: 0 }}
              animate={inView ? { opacity: [0, 0.9, 0.35, 0.9], y: [0, -m.float, 0] } : undefined}
              transition={{ duration: 7, delay: T.motes + m.delay, repeat: Infinity, ease: 'easeInOut' }}
            />
          ))}
        </div>
      )}

      <div className="verse-inner">
        <div ref={frameRef} className="verse-frame">
          {/* 3. Ornamental arch draws itself */}
          {w > 0 && (
            <svg className="verse-frame-svg" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
              <motion.path d={archPath(w, h, 1)} fill="none" stroke="currentColor" strokeWidth={1.2} {...drawProps(inView, T.frame, reduce ? 0.01 : 2.2)} />
              <motion.path
                d={archPath(w, h, 9)}
                fill="none"
                stroke="currentColor"
                strokeWidth={0.7}
                opacity={0.6}
                {...drawProps(inView, T.frame + 0.3 * k, reduce ? 0.01 : 2.2)}
              />
            </svg>
          )}

          <div className="verse-medallion">
            <Star8 draw={drawProps(inView, T.frame + 0.6 * k, reduce ? 0.01 : 1.4)} />
          </div>
          <span className="verse-corner verse-corner-start" aria-hidden="true">
            <Star8 draw={drawProps(inView, T.frame + 1.2 * k, reduce ? 0.01 : 1.2)} />
          </span>
          <span className="verse-corner verse-corner-end" aria-hidden="true">
            <Star8 draw={drawProps(inView, T.frame + 1.2 * k, reduce ? 0.01 : 1.2)} />
          </span>

          {/* 4–5. Verse reveals word by word, then receives a soft gold glow */}
          <blockquote className="verse-quote">
            <motion.p
              className="verse-text"
              lang="ar"
              initial={{ textShadow: '0 0 0px rgba(214, 183, 121, 0)' }}
              animate={inView ? { textShadow: '0 0 18px rgba(214, 183, 121, 0.55)' } : undefined}
              transition={{ duration: reduce ? 0.3 : 2.4, delay: T2.glow, ease: EASE_IN_OUT }}
            >
              {words.map((word, i) => {
                const isFirst = i === 0;
                const isLast = i === words.length - 1;
                const wordEl = (
                  <motion.span
                    className="verse-word"
                    initial={{ opacity: 0, y: reduce ? 0 : 10, filter: reduce ? 'none' : 'blur(5px)' }}
                    animate={inView ? { opacity: 1, y: 0, filter: 'blur(0px)' } : undefined}
                    transition={{ duration: reduce ? 0.3 : 0.9, delay: T.words + i * T.stagger, ease: EASE_OUT }}
                  >
                    {word}
                  </motion.span>
                );
                return (
                  <span key={`${word}-${i}`}>
                    {/* Brackets are bound to their neighboring word so they never wrap onto a line alone. */}
                    {isFirst || isLast ? (
                      <span className="verse-nowrap">
                        {isFirst && (
                          <>
                            <motion.span className="verse-bracket" {...fadeUp(T.words - 0.2 * k, 0)}>
                              {verse.open}
                            </motion.span>
                            {' '}
                          </>
                        )}
                        {wordEl}
                        {isLast && (
                          <>
                            {' '}
                            <motion.span className="verse-bracket" {...fadeUp(T.words + words.length * T.stagger, 0)}>
                              {verse.close}
                            </motion.span>
                          </>
                        )}
                      </span>
                    ) : (
                      wordEl
                    )}
                    {!isLast && ' '}
                  </span>
                );
              })}
            </motion.p>

            {/* 6. Reference */}
            <motion.cite className="verse-ref" {...fadeUp(T2.ref, 6)}>
              <span className="verse-ref-line" aria-hidden="true" />
              {verse.reference}
              <span className="verse-ref-line" aria-hidden="true" />
            </motion.cite>
          </blockquote>

          {/* Headline: hope and trust in Allah */}
          <h2 id="verse-heading" className="intro-headline">
            {verse.headline.map((line, i) => (
              <motion.span key={line} className="intro-headline-line" {...wipe(T2.headline + i * 0.55 * k)}>
                {line}
              </motion.span>
            ))}
          </h2>

          {/* Names: the main visual focus */}
          <motion.p
            className="verse-names"
            initial={{ opacity: 0, scale: reduce ? 1 : 0.94, filter: reduce ? 'none' : 'blur(8px)' }}
            animate={inView ? { opacity: 1, scale: 1, filter: 'blur(0px)' } : undefined}
            transition={{ duration: reduce ? 0.3 : DUR.slow, delay: T2.names, ease: EASE_OUT }}
          >
            <span>{couple.groom.name}</span>
            <span className="amp" aria-hidden="true">
              &amp;
            </span>
            <span className="sr-only">و</span>
            <span>{couple.bride.name}</span>
          </motion.p>

          {/* Closing message */}
          <div className="verse-message">
            {verse.message.map((line, i) => (
              <motion.p key={line} className="verse-blessing" {...fadeUp(T2.message + i * 0.5 * k, 10)}>
                {line}
              </motion.p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
