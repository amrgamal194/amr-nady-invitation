/**
 * Background music for the invitation.
 *
 * - Plays `public/music/invitation.m4a` (a royalty-free track; see MUSIC.md for its license).
 * - Starts automatically: it tries on page load, and because browsers block sound before any
 *   interaction, it otherwise starts on the visitor's first tap (normally the envelope).
 *   A visitor who mutes stays muted for the rest of the session.
 * - Volume is controlled through a Web Audio gain node, because iOS ignores `audio.volume`.
 * - Fades in gently on start and out on mute.
 * - Publishes a smoothed loudness value as the CSS variable `--music-level` (0–1) so a few
 *   visuals can breathe with the music.
 * - If the track is missing or fails to load, a soft synthesized pad is used instead.
 */

const TRACK_URL = `${import.meta.env.BASE_URL}music/invitation.m4a`;
const TARGET_GAIN = 0.35; // comfortable, unobtrusive
const FADE_IN_S = 4;
const FADE_OUT_S = 1.2;
const PREF_KEY = 'amr-nady-sound';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let analyser: AnalyserNode | null = null;
let el: HTMLAudioElement | null = null;
let trackFailed = false;
let padStarted = false;
let running = false;
let meterRaf = 0;
let stopTimer = 0;

/* ---------- Session preference ---------- */

/** True unless the visitor muted the music earlier in this session. */
export function wantsMusic(): boolean {
  try {
    return sessionStorage.getItem(PREF_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function isPlaying(): boolean {
  return running;
}

export function setSoundPreference(on: boolean): void {
  try {
    sessionStorage.setItem(PREF_KEY, on ? 'on' : 'off');
  } catch {
    /* storage unavailable: preference simply isn't remembered */
  }
}

/* ---------- Audio graph ---------- */

function ensureGraph(): boolean {
  if (ctx && master && analyser) return true;
  try {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = 0;
    analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    master.connect(analyser);
    analyser.connect(ctx.destination);
    return true;
  } catch {
    return false;
  }
}

function ensureTrack(): void {
  if (el || !ctx || !master) return;
  el = new Audio();
  el.src = TRACK_URL;
  el.loop = true;
  el.preload = 'auto';
  el.setAttribute('playsinline', '');
  el.addEventListener('error', () => {
    trackFailed = true;
    if (running) startPad();
  });
  ctx.createMediaElementSource(el).connect(master);
}

function fadeTo(value: number, seconds: number): void {
  if (!ctx || !master) return;
  const now = ctx.currentTime;
  master.gain.cancelScheduledValues(now);
  master.gain.setValueAtTime(master.gain.value, now);
  master.gain.linearRampToValueAtTime(value, now + seconds);
}

/** Fallback only: a warm, slow pad, used when the track file is unavailable. */
function startPad(): void {
  if (padStarted || !ctx || !master) return;
  padStarted = true;
  [110, 164.81, 220, 277.18].forEach((f, i) => {
    const osc = ctx!.createOscillator();
    const gain = ctx!.createGain();
    const lfo = ctx!.createOscillator();
    const lfoGain = ctx!.createGain();
    osc.type = 'sine';
    osc.frequency.value = f;
    gain.gain.value = 0.12 / (i + 1);
    lfo.frequency.value = 0.05 + i * 0.02;
    lfoGain.gain.value = 0.04 / (i + 1);
    lfo.connect(lfoGain).connect(gain.gain);
    osc.connect(gain).connect(master!);
    osc.start();
    lfo.start();
  });
}

/* ---------- Loudness meter for visual sync ---------- */

function setLevel(v: number): void {
  document.documentElement.style.setProperty('--music-level', v.toFixed(3));
}

function startMeter(): void {
  if (meterRaf || !analyser) return;
  const data = new Uint8Array(analyser.fftSize);
  let level = 0;
  let last = 0;
  const tick = (t: number) => {
    meterRaf = requestAnimationFrame(tick);
    if (t - last < 50) return; // ~20 updates per second is plenty for a soft glow
    last = t;
    analyser!.getByteTimeDomainData(data);
    let sum = 0;
    for (let i = 0; i < data.length; i++) {
      const s = (data[i] - 128) / 128;
      sum += s * s;
    }
    const rms = Math.sqrt(sum / data.length);
    const target = Math.min(1, rms * 6);
    level += (target - level) * 0.15; // heavy smoothing: breathing, not flickering
    setLevel(level);
  };
  meterRaf = requestAnimationFrame(tick);
}

function stopMeter(): void {
  cancelAnimationFrame(meterRaf);
  meterRaf = 0;
  setLevel(0);
}

/* ---------- Public controls ---------- */

/** Call from inside a user gesture (tap/click/key handler). Safe to call more than once. */
export function startMusic(): void {
  if (running || !ensureGraph() || !ctx) return;
  window.clearTimeout(stopTimer);
  void ctx.resume();
  ensureTrack();
  running = true;

  if (trackFailed || !el) {
    startPad();
  } else {
    el.play().catch((err: unknown) => {
      // Blocked by the browser's autoplay policy: not a broken file, so no fallback tone.
      if (err instanceof DOMException && err.name === 'NotAllowedError') {
        running = false;
        fadeTo(0, 0.01);
        stopMeter();
        return;
      }
      trackFailed = true;
      startPad();
    });
  }
  fadeTo(TARGET_GAIN, FADE_IN_S);
  startMeter();
}

/**
 * Tries to start the music without any interaction. Most browsers refuse until the visitor
 * taps; a few allow it (e.g. sites the visitor uses often). Resolves to whether it is playing.
 */
export async function tryAutoplay(): Promise<boolean> {
  if (running) return true;
  if (!ensureGraph() || !ctx) return false;
  ensureTrack();
  if (!el || trackFailed) return false;
  void ctx.resume();
  try {
    await el.play();
  } catch {
    return false;
  }
  await new Promise((r) => setTimeout(r, 150));
  if (ctx.state !== 'running') {
    // The element "plays" but the audio graph is still suspended, so nothing is audible.
    el.pause();
    return false;
  }
  running = true;
  fadeTo(TARGET_GAIN, FADE_IN_S);
  startMeter();
  return true;
}

export function stopMusic(): void {
  if (!ctx) return;
  running = false;
  fadeTo(0, FADE_OUT_S);
  stopTimer = window.setTimeout(() => {
    if (running) return;
    el?.pause();
    stopMeter();
  }, FADE_OUT_S * 1000 + 100);
}

/** A soft two-note bell when the envelope opens (only used while music is on). */
export function playChime(): void {
  if (!ctx) return;
  const t = ctx.currentTime;
  [659.25, 987.77].forEach((f, i) => {
    const osc = ctx!.createOscillator();
    const g = ctx!.createGain();
    osc.type = 'sine';
    osc.frequency.value = f;
    g.gain.setValueAtTime(0, t + i * 0.12);
    g.gain.linearRampToValueAtTime(0.06, t + i * 0.12 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0005, t + i * 0.12 + 2.2);
    osc.connect(g).connect(ctx!.destination);
    osc.start(t + i * 0.12);
    osc.stop(t + i * 0.12 + 2.3);
  });
}
