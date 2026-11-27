import { useState, type MouseEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { invitation } from '../content';
import { HeartBurst } from './Petals';
import { Heart, Monogram } from './Illustrations';
import { EASE_IN_OUT, EASE_OUT } from '../motion';

interface Props {
  ready: boolean;
}

interface Burst {
  id: number;
  x: number;
  y: number;
}

/** Hero: names in a gold arch with parallax depth and heart bursts on tap. */
export default function Hero({ ready }: Props) {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  // Parallax: the arch drifts slower than the page, and the glow moves the other way.
  const archY = useTransform(scrollY, [0, 700], [0, reduce ? 0 : 120]);
  const archRotateX = useTransform(scrollY, [0, 700], [0, reduce ? 0 : 6]);
  const glowY = useTransform(scrollY, [0, 700], [0, reduce ? 0 : -90]);
  const fade = useTransform(scrollY, [0, 500], [1, 0.25]);

  const [bursts, setBursts] = useState<Burst[]>([]);

  const spawnBurst = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const b = { id: Date.now() + Math.random(), x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    setBursts((list) => [...list.slice(-4), b]);
    window.setTimeout(() => setBursts((list) => list.filter((x) => x.id !== b.id)), 1200);
  };

  const item = (delay: number) => ({
    initial: { opacity: 0, y: reduce ? 0 : 18, filter: reduce ? 'none' : 'blur(6px)' },
    animate: ready ? { opacity: 1, y: 0, filter: 'blur(0px)' } : {},
    transition: { duration: 1.4, delay, ease: EASE_OUT },
  });

  return (
    <section className="hero" aria-labelledby="hero-title">
      <motion.div className="hero-glow" style={{ y: glowY }} aria-hidden="true" />

      <motion.div
        className="hero-arch"
        style={{ y: archY, rotateX: archRotateX, opacity: fade, transformPerspective: 900 }}
        initial={{ opacity: 0, scale: reduce ? 1 : 0.96 }}
        animate={ready ? { opacity: 1, scale: 1 } : {}}
        transition={{ duration: 1.6, ease: EASE_OUT }}
      >
        <motion.div className="monogram-wrap" {...item(0)}>
          <Monogram className="hero-monogram" />
        </motion.div>

        <motion.p className="hero-kicker" {...item(0.2)}>
          {invitation.opening}
        </motion.p>

        <motion.h1 id="hero-title" className="hero-names" {...item(0.5)}>
          <button type="button" className="hero-name tap" onClick={spawnBurst} aria-label={invitation.couple.groom.name}>
            {invitation.couple.groom.name}
          </button>
          <motion.span
            className="hero-heart"
            aria-hidden="true"
            animate={ready && !reduce ? { scale: [1, 1.12, 1], filter: ['drop-shadow(0 0 0px #EBCFD1)', 'drop-shadow(0 0 10px #EBCFD1)', 'drop-shadow(0 0 0px #EBCFD1)'] } : {}}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Heart />
          </motion.span>
          <span className="sr-only">و</span>
          <button type="button" className="hero-name tap" onClick={spawnBurst} aria-label={invitation.couple.bride.name}>
            {invitation.couple.bride.name}
          </button>
        </motion.h1>

        <motion.p className="hero-title" {...item(0.9)}>
          {invitation.title}
        </motion.p>

        <motion.div
          className="gold-rule"
          aria-hidden="true"
          initial={{ scaleX: 0 }}
          animate={ready ? { scaleX: 1 } : {}}
          transition={{ duration: 1.6, delay: 1.2, ease: EASE_IN_OUT }}
        />
      </motion.div>

      <motion.a className="hero-scroll" href="#intro" {...item(1.6)} aria-label="انتقل إلى التفاصيل">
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
