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
import { getSoundPreference, setSoundPreference, startMusic, stopMusic } from './audio';

export default function App() {
  const [opened, setOpened] = useState(false);
  // Sound is off by default. It only starts after the visitor taps the toggle.
  const [soundOn, setSoundOn] = useState(false);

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
   * The envelope tap is the visitor's first explicit interaction. If they turned music on
   * earlier in this session, it resumes here. Returns whether music is playing.
   */
  const handleEnvelopeTap = useCallback((): boolean => {
    if (soundOn) return true;
    if (!getSoundPreference()) return false;
    startMusic();
    setSoundOn(true);
    return true;
  }, [soundOn]);

  return (
    // reducedMotion="user" disables transform/layout animations when the OS asks for reduced motion.
    <MotionConfig reducedMotion="user">
      <motion.main
        className="site"
        initial={{ opacity: 0 }}
        animate={{ opacity: opened ? 1 : 0 }}
        transition={{ duration: 1.2, delay: opened ? 0.3 : 0 }}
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
