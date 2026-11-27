import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { invitation } from '../content';
import Reveal from './Reveal';
import TiltCard from './TiltCard';
import { BrideFigure, CodeIcon, GroomFigure, Monogram, PharmacyIcon } from './Illustrations';

gsap.registerPlugin(ScrollTrigger);

const HEART_PATH =
  'M60 88 C36 70 22 56 22 40 C22 28 31 20 42 20 C50 20 56 25 60 31 C64 25 70 20 78 20 C89 20 98 28 98 40 C98 56 84 70 60 88 Z';

/**
 * Story section, driven by a scroll-scrubbed GSAP timeline:
 * the two worlds start apart, move toward each other, their symbols fade,
 * a shared heart draws itself, and the monogram settles in the center.
 */
export default function Couple() {
  const { groom, bride } = invitation.couple;
  const root = useRef<HTMLElement>(null);
  const groomEl = useRef<HTMLDivElement>(null);
  const brideEl = useRef<HTMLDivElement>(null);
  const groomSym = useRef<HTMLDivElement>(null);
  const brideSym = useRef<HTMLDivElement>(null);
  const heartPath = useRef<SVGPathElement>(null);
  const monogram = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !root.current) return;

    const ctx = gsap.context(() => {
      const heart = heartPath.current;
      const len = heart ? heart.getTotalLength() : 0;
      if (heart) gsap.set(heart, { strokeDasharray: len, strokeDashoffset: len });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          // Finishes once the section's center reaches the middle of the screen,
          // so the heart and monogram are complete while the cards are still in view.
          start: 'top 85%',
          end: 'center 55%',
          scrub: 1,
        },
      });

      // RTL: Amr's card is on the right, Nady's on the left. Each starts slightly outward and
      // moves toward the center. Offsets stay under the 20px gutter so cards never get cropped.
      tl.fromTo(groomEl.current, { x: 10, rotate: 2, opacity: 0.55 }, { x: 0, rotate: 0, opacity: 1, ease: 'none' }, 0)
        .fromTo(brideEl.current, { x: -10, rotate: -2, opacity: 0.55 }, { x: 0, rotate: 0, opacity: 1, ease: 'none' }, 0)
        // The profession icons stay visible; they lift slightly as the two worlds meet.
        .fromTo([groomSym.current, brideSym.current], { y: 6, scale: 0.9 }, { y: 0, scale: 1, ease: 'none' }, 0.2)
        .to(heart, { strokeDashoffset: 0, fillOpacity: 0.14, ease: 'none' }, 0.5)
        .fromTo(monogram.current, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, ease: 'none' }, 0.7);
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section id="couple" ref={root} className="section couple" aria-label="عمرو وندى">
      <p></p>
      <Reveal>
        <p className="eyebrow">Amr &amp; Nady</p>
      </Reveal>

      <div className="story" aria-label="قصتنا">
        <div ref={groomEl} className="story-figure story-groom">
          <TiltCard className="story-card">
            <GroomFigure />
            <div className="story-caption">
              <h3 className="couple-name">{groom.name}</h3>
              <div ref={groomSym}>
                <CodeIcon className="story-symbol" />
              </div>
            </div>
          </TiltCard>
        </div>

        <div ref={brideEl} className="story-figure story-bride">
          <TiltCard className="story-card">
            <BrideFigure />
            <div className="story-caption">
              <h3 className="couple-name">{bride.name}</h3>
              <div ref={brideSym}>
                <PharmacyIcon className="story-symbol" />
              </div>
            </div>
          </TiltCard>
        </div>
      </div>

      <div className="meeting">
        <svg viewBox="0 0 120 110" className="meeting-heart" aria-hidden="true">
          <path
            ref={heartPath}
            d={HEART_PATH}
            fill="currentColor"
            fillOpacity={0}
            stroke="currentColor"
            strokeWidth={1.4}
            strokeLinejoin="round"
          />
        </svg>
        <div ref={monogram} className="meeting-monogram">
          <Monogram />
        </div>
      </div>
    </section>
  );
}
