import { motion } from 'framer-motion';

/*
 * Custom line-art illustrations for Amr & Nady.
 * One consistent style: fine champagne-gold strokes, soft ivory/blush fills, no emoji glyphs.
 */

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.4,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

/** Amr: a groom silhouette with a slim laptop at his side. */
export function GroomFigure({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 140 160" className={`figure ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id="groom-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FBF1DE" />
          <stop offset="1" stopColor="#E9D3A6" />
        </linearGradient>
      </defs>
      <path d="M22 158 Q24 98 70 94 Q116 98 118 158 Z" {...stroke} fill="url(#groom-fill)" />
      <path d="M58 96 L70 124 L82 96" {...stroke} />
      <path d="M70 124 L70 158" {...stroke} opacity="0.5" />
      <circle cx="70" cy="58" r="22" {...stroke} fill="#FFF9F0" />
      <path d="M48 56 Q50 34 70 34 Q92 34 92 56 Q86 44 70 44 Q56 44 48 56 Z" fill="currentColor" opacity="0.85" />
      <g transform="translate(96 112)">
        <rect x="0" y="0" width="30" height="20" rx="2" {...stroke} fill="#FFF9F0" />
        <path d="M-4 22 H34" {...stroke} />
        <path d="M11 9 L7 12 L11 15 M19 9 L23 12 L19 15" {...stroke} strokeWidth={1} />
      </g>
    </svg>
  );
}

/** Nady: a bride silhouette with a veil and a small bloom. */
export function BrideFigure({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 140 160" className={`figure ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id="bride-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FCF1F1" />
          <stop offset="1" stopColor="#EBCFD1" />
        </linearGradient>
      </defs>
      <path d="M46 62 Q34 96 26 158 M94 62 Q106 96 114 158" {...stroke} opacity="0.55" />
      <path d="M30 158 Q34 96 70 88 Q106 96 110 158 Z" {...stroke} fill="url(#bride-fill)" />
      <path d="M56 94 Q70 104 84 94" {...stroke} />
      <circle cx="70" cy="60" r="20" {...stroke} fill="#FFF9F0" />
      <path d="M52 58 Q54 36 70 36 Q88 36 88 58 Q82 46 70 46 Q58 46 52 58 Z" fill="currentColor" opacity="0.8" />
      <circle cx="78" cy="38" r="5" fill="currentColor" opacity="0.65" />
      <g transform="translate(40 118)">
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx="0" cy="-6" rx="4" ry="6" transform={`rotate(${a})`} fill="#C58F98" opacity="0.75" />
        ))}
        <circle r="2.4" fill="#D6B779" />
      </g>
    </svg>
  );
}

/** Nady's symbol: a delicate pharmacy bottle with a cross label. */
export function PharmacyIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 56" className={`motif ${className}`} aria-hidden="true">
      <path d="M18 6 H30" {...stroke} />
      <rect x="16" y="4" width="16" height="6" rx="1.5" fill="currentColor" opacity="0.25" />
      <path d="M18 10 V18 Q10 24 10 34 Q10 50 24 50 Q38 50 38 34 Q38 24 30 18 V10" {...stroke} fill="#FFF9F0" />
      <path d="M24 26 V40 M17 33 H31" {...stroke} />
    </svg>
  );
}

/** Amr's symbol: code brackets. */
export function CodeIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={`motif ${className}`} aria-hidden="true">
      <path d="M18 12 L6 24 L18 36" {...stroke} />
      <path d="M30 12 L42 24 L30 36" {...stroke} />
      <path d="M27 10 L21 38" {...stroke} opacity="0.5" />
    </svg>
  );
}

/** Solid heart used everywhere instead of the emoji heart. */
export function Heart({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 22" className={`heart-icon ${className}`} aria-hidden="true">
      <path
        d="M12 21 C5.5 16.2 1.5 12.4 1.5 7.6 C1.5 4.3 4 1.8 7.1 1.8 C9.1 1.8 10.9 2.9 12 4.6 C13.1 2.9 14.9 1.8 16.9 1.8 C20 1.8 22.5 4.3 22.5 7.6 C22.5 12.4 18.5 16.2 12 21 Z"
        fill="currentColor"
      />
    </svg>
  );
}

/** Eight-point Islamic star (two interlaced squares) with a center dot. */
const SQUARE_A = 'M-7 -7 H7 V7 H-7 Z';
const SQUARE_B = 'M0 -9.9 L9.9 0 L0 9.9 L-9.9 0 Z';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function Star8({ className = '', draw }: { className?: string; draw?: Record<string, any> }) {
  return (
    <svg viewBox="-12 -12 24 24" className={`star8 ${className}`} aria-hidden="true">
      <motion.path d={SQUARE_A} {...stroke} strokeWidth={1} {...draw} />
      <motion.path d={SQUARE_B} {...stroke} strokeWidth={1} {...draw} />
      <circle r="1.6" fill="currentColor" />
    </svg>
  );
}

/**
 * Cameo of the couple: Amr and Nady side by side inside a fine gold double ring,
 * with a small heart above them. Used in the hero.
 */
export function CoupleEmblem({ className = '' }: { className?: string }) {
  return (
    <div className={`couple-emblem ${className}`} aria-hidden="true">
      <svg className="couple-emblem-ring" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="57" fill="rgba(255,249,240,0.85)" stroke="#D6B779" strokeWidth="1" />
        <circle cx="60" cy="60" r="52" fill="none" stroke="#D6B779" strokeWidth="0.6" strokeDasharray="1 3" />
      </svg>
      <div className="couple-emblem-figures">
        <GroomFigure />
        <BrideFigure />
      </div>
      <span className="couple-emblem-heart">
        <Heart />
      </span>
    </div>
  );
}

/** Amr & Nady monogram: A and N in a fine double circle. */
export function Monogram({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={`monogram ${className}`} aria-label="A & N" role="img">
      <circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.7" />
      <circle cx="60" cy="60" r="48" fill="none" stroke="currentColor" strokeWidth="0.6" strokeDasharray="1 3" opacity="0.55" />
      <text x="42" y="69" textAnchor="middle" fontFamily="'Cormorant Garamond', serif" fontStyle="italic" fontWeight="500" fontSize="38" fill="#713D4B">
        A
      </text>
      <text x="80" y="69" textAnchor="middle" fontFamily="'Cormorant Garamond', serif" fontStyle="italic" fontWeight="500" fontSize="38" fill="#713D4B">
        N
      </text>
      <circle cx="61" cy="60" r="1.8" fill="currentColor" />
    </svg>
  );
}
