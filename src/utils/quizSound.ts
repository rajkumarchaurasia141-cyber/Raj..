// Synthesized Web Audio API sound effects for Bihar Board quiz feedback.
// No external audio files are loaded; AudioContext is initialized only inside
// user interaction handlers to respect browser autoplay policies.

const QUIZ_SOUND_KEY = 'vidya_quiz_sound_enabled';

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function isQuizSoundEnabled(): boolean {
  try {
    const val = localStorage.getItem(QUIZ_SOUND_KEY);
    return val === null ? true : val === 'true';
  } catch {
    return true;
  }
}

export function setQuizSoundEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(QUIZ_SOUND_KEY, enabled ? 'true' : 'false');
  } catch {}
}

/**
 * Cheerful celebration chime + gentle synthesized applause burst (score >= 60%).
 */
export function playQuizCelebrationSound(): void {
  if (!isQuizSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // 1. Bright ascending celebration chime (C5 - E5 - G5 - C6 - E6)
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = idx === notes.length - 1 ? 'triangle' : 'sine';
    const start = now + idx * 0.085;
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.14, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.45);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.48);
  });

  // 2. Soft synthesized applause (staggered bandpass noise claps)
  try {
    const clapCount = 14;
    const bufferSize = Math.floor(ctx.sampleRate * 0.06);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }

    for (let c = 0; c < clapCount; c++) {
      const start = now + 0.25 + c * 0.065 + Math.random() * 0.03;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1100 + Math.random() * 900, start);
      filter.Q.setValueAtTime(1.4, start);

      const gain = ctx.createGain();
      const peak = 0.065 * (1 - c / (clapCount + 4));
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(peak, start + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.058);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(start);
    }
  } catch {
    // Ignore applause buffer error if browser restricts audio buffer synthesis
  }
}

/**
 * Soft, gentle descending encouraging tone (score < 60%).
 */
export function playQuizEncouragingSound(): void {
  if (!isQuizSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [392.0, 349.23, 329.63, 261.63]; // G4 - F4 - E4 - C4 (warm, supportive cadence)
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const start = now + idx * 0.16;
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.11, start + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.42);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.45);
  });
}

/**
 * Very soft subtle click when selecting an option (optional, respects mute).
 */
export function playOptionTapSound(): void {
  if (!isQuizSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(580, now);
  osc.frequency.exponentialRampToValueAtTime(420, now + 0.045);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.035, now + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.055);
}
