import { invitation } from '../content';
import Reveal from './Reveal';
import Ornament from './Ornament';

export default function Closing() {
  const { groom, bride } = invitation.couple;
  return (
    <footer className="section closing">
      <Reveal>
        <Ornament className="closing-ornament" />
      </Reveal>
      <Reveal delay={0.2}>
        <p className="closing-line">{invitation.closing.line}</p>
      </Reveal>
      <Reveal delay={0.4}>
        <p className="closing-thanks">{invitation.closing.thanks}</p>
      </Reveal>
      <Reveal delay={0.7}>
        <p className="closing-names">
          <span>{groom.name}</span>
          <span className="amp" aria-hidden="true">
            &amp;
          </span>
          <span className="sr-only">و</span>
          <span>{bride.name}</span>
        </p>
      </Reveal>
    </footer>
  );
}
