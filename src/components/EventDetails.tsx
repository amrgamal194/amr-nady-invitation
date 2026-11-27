import { useEffect, useState } from 'react';
import { invitation } from '../content';
import Reveal from './Reveal';
import TiltCard from './TiltCard';

function getRemaining(target: number) {
  const diff = Math.max(0, target - Date.now());
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff / 3_600_000) % 24),
    minutes: Math.floor((diff / 60_000) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

/** Countdown renders only when `eventISO` is set in content.ts. */
function Countdown({ iso }: { iso: string }) {
  const target = new Date(iso).getTime();
  const [t, setT] = useState(() => getRemaining(target));

  useEffect(() => {
    const id = window.setInterval(() => setT(getRemaining(target)), 1000);
    return () => window.clearInterval(id);
  }, [target]);

  const units: [string, number][] = [
    ['يوم', t.days],
    ['ساعة', t.hours],
    ['دقيقة', t.minutes],
    ['ثانية', t.seconds],
  ];

  return (
    <ul className="countdown" aria-label="الوقت المتبقي">
      {units.map(([label, value]) => (
        <li key={label} className="countdown-item">
          <span className="countdown-value">{String(value).padStart(2, '0')}</span>
          <span className="countdown-label">{label}</span>
        </li>
      ))}
    </ul>
  );
}

export default function EventDetails() {
  const { heading, eventISO, date, time, location, mapUrl, mapLabel } = invitation.event;

  const rows = [
    { k: 'التاريخ', v: date },
    { k: 'الوقت', v: time },
    { k: 'المكان', v: location },
  ];

  return (
    <section id="details" className="section event" aria-labelledby="event-title">
      <Reveal>
        <p className="eyebrow">Save the Date</p>
        <h2 id="event-title" className="section-title">{heading}</h2>
      </Reveal>

      <Reveal delay={0.15}>
        <TiltCard max={5}>
          <div className="card event-card">
          <dl className="event-list">
            {rows.map((r) => (
              <div key={r.k} className="event-row">
                <dt>{r.k}</dt>
                <dd>{r.v}</dd>
              </div>
            ))}
          </dl>

          {eventISO && <Countdown iso={eventISO} />}

          <a className="btn btn-outline" href={mapUrl} target="_blank" rel="noopener noreferrer">
            {mapLabel}
          </a>
          </div>
        </TiltCard>
      </Reveal>
    </section>
  );
}
