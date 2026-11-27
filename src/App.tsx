import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import Opening from './components/Opening';
import Hero from './components/Hero';
import Couple from './components/Couple';
import Verse from './components/Verse';
import EventDetails from './components/EventDetails';
import Closing from './components/Closing';
import Divider from './components/Divider';
import Petals from './components/Petals';
import SoundToggle from './components/SoundToggle';
import { isPlaying, setSoundPreference, startMusic, stopMusic, tryAutoplay, wantsMusic } from './audio';

export default function App() {
  const [opened, setOpened] = useState(false);
  // Reflects whether music is actually playing. Music starts automatically (see below).
  const [soundOn, setSoundOn] = useState(false);

  /**
   * Automatic music: try right away; browsers usually block sound until the visitor
   * interacts, so also start on the first tap/click/key anywhere (normally the envelope).
   * A visitor who muted earlier in this session is left muted.
   */
  useEffect(() => {
    if (!wantsMusic()) return;
    let done = false;

    const onFirstGesture = (e: Event) => {
      // Taps on the music button are handled by the button itself.
      if (e.target instanceof Element && e.target.closest('.sound-toggle')) return;
      cleanup();
      if (done || !wantsMusic() || isPlaying()) return;
      done = true;
      startMusic();
      setSoundOn(true);
    };

    const events = ['click', 'touchend', 'keydown'] as const;
    const cleanup = () => events.forEach((ev) => window.removeEventListener(ev, onFirstGesture, true));
    events.forEach((ev) => window.addEventListener(ev, onFirstGesture, true));

    void tryAutoplay().then((ok) => {
      if (ok && !done) {
        done = true;
        cleanup();
        setSoundOn(true);
      }
    });

    return cleanup;
  }, []);

  // Keep the page locked while the opening sequence is shown.
  useEffect(() => {
    document.body.style.overflow = opened ? '' : 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [opened]);

  const toggleSound = useCallback(() => {
    const next = !soundOn;
    if (next) startMusic();
    else stopMusic();
    setSoundPreference(next);
    setSoundOn(next);
  }, [soundOn]);

  /**
   * The envelope tap: make sure the music is playing (unless the visitor muted it) so the
   * opening chime and music arrive together. Returns whether music is playing.
   */
  const handleEnvelopeTap = useCallback((): boolean => {
    if (!wantsMusic()) return false;
    startMusic();
    setSoundOn(true);
    return true;
  }, []);

  return (
    // reducedMotion="user" disables transform/layout animations when the OS asks for reduced motion.
    <MotionConfig reducedMotion="user">
      <motion.main
        className="site"
        initial={{ opacity: 0 }}
        animate={{ opacity: opened ? 1 : 0 }}
        // Quick: the opening's bloom of light already covers the cut, so the site appears beneath it.
        transition={{ duration: 0.5 }}
        aria-hidden={!opened}
      >
        <Petals />
        <Hero ready={opened} />
        <Verse />
        <Divider />
        <Couple />
        <Divider />
        <EventDetails />
        <Divider />
        <Closing />
      </motion.main>

      {opened && <SoundToggle on={soundOn} onToggle={toggleSound} />}

      <AnimatePresence>
        {!opened && (
          <Opening
            key="opening"
            onOpen={() => setOpened(true)}
            soundOn={soundOn}
            onToggleSound={toggleSound}
            onEnvelopeTap={handleEnvelopeTap}
          />
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
