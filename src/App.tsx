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
import { isPlaying, startMusic, stopMusic, tryAutoplay } from './audio';

export default function App() {
  const [opened, setOpened] = useState(false);

  /**
   * Music always plays (there is no mute button). It tries to start right away; browsers
   * block sound until the visitor interacts, so every tap/click/key also starts it if it
   * isn't playing yet (normally the envelope tap does it).
   * It pauses while the page is hidden (another app/tab) and resumes on return.
   */
  useEffect(() => {
    let leftPage = false;

    const onGesture = () => {
      if (!isPlaying() && !document.hidden) startMusic();
    };

    const onVisibility = () => {
      if (document.hidden) {
        leftPage = isPlaying();
        if (leftPage) stopMusic();
      } else if (leftPage) {
        leftPage = false;
        startMusic();
      } else if (!isPlaying()) {
        // Opened in a background tab: try autoplay once the visitor actually sees the page.
        void tryAutoplay();
      }
    };

    const events = ['click', 'touchend', 'keydown'] as const;
    events.forEach((ev) => window.addEventListener(ev, onGesture, true));
    document.addEventListener('visibilitychange', onVisibility);
    if (!document.hidden) void tryAutoplay();

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, onGesture, true));
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // Keep the page locked while the opening sequence is shown.
  useEffect(() => {
    document.body.style.overflow = opened ? '' : 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [opened]);

  /** The envelope tap starts the music (if it isn't already) so the chime and music arrive together. */
  const handleEnvelopeTap = useCallback((): boolean => {
    startMusic();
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

      <AnimatePresence>
        {!opened && <Opening key="opening" onOpen={() => setOpened(true)} onEnvelopeTap={handleEnvelopeTap} />}
      </AnimatePresence>
    </MotionConfig>
  );
}
