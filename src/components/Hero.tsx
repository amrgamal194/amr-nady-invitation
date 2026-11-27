import { useState, type MouseEvent, type PointerEvent } from 'react';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { invitation } from '../content';
import { HeartBurst } from './Petals';
import { CoupleEmblem, Star8 } from './Illustrations';
import { FloralSpray, Sparkles, type SparkleSpot } from './Decor';
import { archPath, useElementSize } from './arch';
import { EASE_IN_OUT, EASE_OUT, drawProps } from '../motion';

interface Props {
  ready: boolean;
}

interface Burst {
  id: number;
  x: number;
  y: number;
}

const HERO_SPARKLES: SparkleSpot[] = [
  { x: 10, y: 18, size: 12, delay: 0.4 },
  { x: 88, y: 14, size: 15, delay: 1.3 },
  { x: 94, y: 52, size: 10, delay: 2.2 },
  { x: 5, y: 62, size: 13, delay: 0.9 },
  { x: 16, y: 88, size: 10, delay: 1.8 },
  { x: 84, y: 86, size: 12, delay: 0.2 },
];

/**
 * Screen 2: the hero. Three depth layers (soft light, the drawn Islamic arch, florals and
 * sparkles) move at different speeds with scroll and pointer for a gentle 3D parallax.
 * It enters by resolving out of the opening's bloom of light (scale + blur), so the
 * envelope and the hero read as one continuous shot.
 */
export default function Hero({ ready }: Props) {
  const reduce = useReducedMotion();
  const k = reduce ? 0 : 1;

  /* ---------- Scroll parallax ---------- */
  const { scrollY } = useScroll();
  const archY = useTransform(scrollY, [0, 700], [0, 110 * k]);
  const backY = useTransform(scrollY, [0, 700], [0, -70 * k]);
  const frontY = useTransform(scrollY, [0, 700], [0, 170 * k]);
  const fade = useTransform(scrollY, [0, 520], [1, 0.2]);

  /* ---------- Pointer parallax (mouse/trackpad; touch relies on the idle motion) ---------- */
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 60, damping: 18 });
  const smy = useSpring(my, { stiffness: 60, damping: 18 });
  const backX = useTransform(smx, (v) => v * -14);
  const backYp = useTransform(smy, (v) => v * -10);
  const archRotY = useTransform(smx, (v) => v * 4);
  const archRotX = useTransform(smy, (v) => v * -3);
  const frontX = useTransform(smx, (v) => v * 18);
  const frontYp = useTransform(smy, (v) => v * 12);

  const handleMove = (e: PointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType !== 'mouse') return;
    mx.set((e.clientX / window.innerWidth) * 2 - 1);
    my.set((e.clientY / window.innerHeight) * 2 - 1);
  };

  /* ---------- Arch frame (measured so the stroke can draw itself) ---------- */
  const [archRef, { w, h }] = useElementSize<HTMLDivElement>();

  /* ---------- Tap a name: heart burst ---------- */
  const [bursts, setBursts] = useState<Burst[]>([]);
  const spawnBurst = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const b = { id: Date.now() + Math.random(), x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    setBursts((list) => [...list.slice(-4), b]);
    window.setTimeout(() => setBursts((list) => list.filter((x) => x.id !== b.id)), 1200);
  };

  /* ---------- Choreography (seconds after the hero appears) ---------- */
  const at = {
    frame: 0.3 * k,
    medallion: 0.9 * k,
    bismillah: 0.7 * k,
    emblem: 1.0 * k,
    florals: 1.1 * k,
    groom: 1.45 * k,
    amp: 1.85 * k,
    bride: 2.0 * k,
    title: 2.7 * k,
    tagline: 3.1 * k,
    scroll: 3.8 * k,
  };

  const rise = (delay: number, y = 14) => ({
    initial: { opacity: 0, y: reduce ? 0 : y, filter: reduce ? 'none' : 'blur(6px)' },
    animate: ready ? { opacity: 1, y: 0, filter: 'blur(0px)' } : undefined,
    transition: { duration: reduce ? 0.3 : 1.2, delay, ease: EASE_OUT },
  });

  // Names: right-to-left wipe (Arabic reading direction) while lifting out of a soft blur.
  const nameReveal = (delay: number) => ({
    initial: reduce
      ? { opacity: 0 }
      : { opacity: 0, y: 22, filter: 'blur(10px)', clipPath: 'inset(-30% 0% -30% 100%)' },
    animate: ready ? { opacity: 1, y: 0, filter: 'blur(0px)', clipPath: 'inset(-30% 0% -30% 0%)' } : undefined,
    transition: { duration: reduce ? 0.3 : 1.5, delay, ease: EASE_IN_OUT },
  });

  return (
    <section className="hero" aria-labelledby="hero-title" onPointerMove={handleMove}>
      {/* Whole-screen entrance: resolves out of the opening's light (scale + blur) */}
      <motion.div
        className="hero-stage"
        initial={{ opacity: 0, scale: reduce ? 1 : 1.1, filter: reduce ? 'none' : 'blur(14px)' }}
        animate={ready ? { opacity: 1, scale: 1, filter: 'blur(0px)' } : undefined}
        transition={{ duration: reduce ? 0.4 : 1.5, ease: EASE_OUT }}
      >
        {/* Back layer: soft blush and gold light */}
        <motion.div className="hero-back" style={{ x: backX, y: backY, translateY: backYp }} aria-hidden="true">
          <span className="hero-blob hero-blob-a" />
          <span className="hero-blob hero-blob-b" />
          <span className="hero-blob hero-blob-c" />
        </motion.div>

        {/* Middle layer: the arch */}
        <motion.div
          className="hero-arch-wrap"
          style={{ y: archY, opacity: fade, rotateX: archRotX, rotateY: archRotY, transformPerspective: 1000 }}
        >
          <div ref={archRef} className="hero-arch">
            {w > 0 && (
              <svg className="hero-arch-svg" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
                <defs>
                  <linearGradient id="hero-arch-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#FFFDF8" stopOpacity="0.92" />
                    <stop offset="1" stopColor="#FBF1E3" stopOpacity="0.86" />
                  </linearGradient>
                </defs>
                <motion.path
                  d={archPath(w, h, 1)}
                  fill="url(#hero-arch-fill)"
                  initial={{ opacity: 0 }}
                  animate={ready ? { opacity: 1 } : undefined}
                  transition={{ duration: 1.2, delay: at.frame }}
                />
                <motion.path d={archPath(w, h, 1)} fill="none" stroke="#D6B779" strokeWidth={1.3} {...drawProps(ready, at.frame, reduce ? 0.01 : 2.2)} />
                <motion.path
                  d={archPath(w, h, 9)}
                  fill="none"
                  stroke="#D6B779"
                  strokeWidth={0.7}
                  strokeDasharray="1 4"
                  {...drawProps(ready, at.frame + 0.4 * k, reduce ? 0.01 : 2.2)}
                />
              </svg>
            )}

            <div className="hero-medallion">
              <Star8 draw={drawProps(ready, at.medallion, reduce ? 0.01 : 1.4)} />
            </div>

            <div className="hero-content">
              <motion.p className="hero-bismillah" lang="ar" {...rise(at.bismillah, 8)}>
                {invitation.bismillah}
              </motion.p>

              <motion.div
                className="hero-emblem"
                initial={{ opacity: 0, scale: reduce ? 1 : 0.6, rotate: reduce ? 0 : -12 }}
                animate={ready ? { opacity: 1, scale: 1, rotate: 0 } : undefined}
                transition={{ duration: reduce ? 0.3 : 1.3, delay: at.emblem, ease: EASE_OUT }}
              >
                <CoupleEmblem />
              </motion.div>

              <h1 id="hero-title" className={`hero-names ${ready && !reduce ? 'is-shimmering' : ''}`}>
                <motion.button type="button" className="hero-name tap" onClick={spawnBurst} aria-label={invitation.couple.groom.name} {...nameReveal(at.groom)}>
                  {invitation.couple.groom.name}
                </motion.button>
                <motion.span
                  className="amp hero-amp"
                  aria-hidden="true"
                  initial={{ opacity: 0, scale: reduce ? 1 : 0.3, rotate: reduce ? 0 : -30 }}
                  animate={ready ? { opacity: 1, scale: 1, rotate: 0 } : undefined}
                  transition={{ duration: reduce ? 0.3 : 0.9, delay: at.amp, ease: EASE_OUT }}
                >
                  &amp;
                </motion.span>
                <span className="sr-only">و</span>
                <motion.button type="button" className="hero-name tap" onClick={spawnBurst} aria-label={invitation.couple.bride.name} {...nameReveal(at.bride)}>
                  {invitation.couple.bride.name}
                </motion.button>
              </h1>

              <div className="hero-cartouche">
                <motion.span
                  className="hero-cartouche-line"
                  aria-hidden="true"
                  initial={{ scaleX: 0 }}
                  animate={ready ? { scaleX: 1 } : undefined}
                  transition={{ duration: 1, delay: at.title, ease: EASE_IN_OUT }}
                  style={{ transformOrigin: 'left' }}
                />
                <motion.p className="hero-title" {...rise(at.title + 0.2 * k, 6)}>
                  {invitation.title}
                </motion.p>
                <motion.span
                  className="hero-cartouche-line"
                  aria-hidden="true"
                  initial={{ scaleX: 0 }}
                  animate={ready ? { scaleX: 1 } : undefined}
                  transition={{ duration: 1, delay: at.title, ease: EASE_IN_OUT }}
                  style={{ transformOrigin: 'right' }}
                />
              </div>

              <p className="hero-tagline">
                {invitation.heroTagline.map((line, i) => (
                  <motion.span key={line} className="hero-tagline-line" {...rise(at.tagline + i * 0.35 * k, 8)}>
                    {line}
                  </motion.span>
                ))}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Front layer: florals hugging the arch, and sparkles */}
        <motion.div className="hero-front" style={{ x: frontX, y: frontY, translateY: frontYp }} aria-hidden="true">
          <motion.div
            className="hero-floral-wrap hero-floral-top-start"
            initial={{ opacity: 0, scale: reduce ? 1 : 0.4 }}
            animate={ready ? { opacity: 1, scale: 1 } : undefined}
            transition={{ duration: reduce ? 0.3 : 1.4, delay: at.florals, ease: EASE_OUT }}
          >
            <FloralSpray />
          </motion.div>
          <motion.div
            className="hero-floral-wrap hero-floral-top-end"
            initial={{ opacity: 0, scale: reduce ? 1 : 0.4 }}
            animate={ready ? { opacity: 1, scale: 1 } : undefined}
            transition={{ duration: reduce ? 0.3 : 1.4, delay: at.florals + 0.15 * k, ease: EASE_OUT }}
          >
            <FloralSpray flip delay={1.2} />
          </motion.div>
          <motion.div
            className="hero-floral-wrap hero-floral-bottom-start"
            initial={{ opacity: 0, scale: reduce ? 1 : 0.4 }}
            animate={ready ? { opacity: 1, scale: 1 } : undefined}
            transition={{ duration: reduce ? 0.3 : 1.4, delay: at.florals + 0.3 * k, ease: EASE_OUT }}
          >
            <FloralSpray delay={2.1} />
          </motion.div>
          <motion.div
            className="hero-floral-wrap hero-floral-bottom-end"
            initial={{ opacity: 0, scale: reduce ? 1 : 0.4 }}
            animate={ready ? { opacity: 1, scale: 1 } : undefined}
            transition={{ duration: reduce ? 0.3 : 1.4, delay: at.florals + 0.45 * k, ease: EASE_OUT }}
          >
            <FloralSpray flip delay={0.6} />
          </motion.div>
          {ready && <Sparkles spots={HERO_SPARKLES} className="hero-sparkles" />}
        </motion.div>
      </motion.div>

      <motion.a className="hero-scroll" href="#intro" {...rise(at.scroll, 0)} aria-label="انتقل إلى التفاصيل">
        <span className="hero-scroll-line" aria-hidden="true" />
      </motion.a>

      <AnimatePresence>
        {bursts.map((b) => (
          <HeartBurst key={b.id} x={b.x} y={b.y} />
        ))}
      </AnimatePresence>
    </section>
  );
}
