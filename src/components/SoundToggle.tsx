interface Props {
  on: boolean;
  onToggle: () => void;
}

/**
 * Music toggle. Off: a quiet speaker with a small cross.
 * On: four gold bars that sway gently, with a breathing ring.
 */
export default function SoundToggle({ on, onToggle }: Props) {
  const label = on ? 'إيقاف الموسيقى' : 'تشغيل الموسيقى';
  return (
    <button type="button" className="sound-toggle" onClick={onToggle} aria-pressed={on} aria-label={label} title={label}>
      {on ? (
        <span className="sound-bars" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </span>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M11 5 6 9H3v6h3l5 4V5Z" />
          <path d="m16 9 5 6M21 9l-5 6" />
        </svg>
      )}
    </button>
  );
}
