// Realistic paper page-flip sound synthesized via Web Audio API.
// Works 100% offline / on GitHub Pages without external audio assets.

let sharedAudioCtx: AudioContext | null = null;
let cachedNoiseBuffer: AudioBuffer | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  const duration = 0.4;
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * duration);

  if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === sampleRate && cachedNoiseBuffer.length === length) {
    return cachedNoiseBuffer;
  }

  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);

  // Subtle pink-ish noise shaping for warmer paper texture
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + white * 0.029;
    b1 = 0.985 * b1 + white * 0.032;
    b2 = 0.950 * b2 + white * 0.048;
    data[i] = (b0 + b1 + b2 + white * 0.24) * 1.4;
  }

  cachedNoiseBuffer = buffer;
  return buffer;
}

export function playPageFlipSound(direction: 'next' | 'prev' = 'next'): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const duration = 0.30;

    // 1. Primary paper rustle & sweep
    const noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuffer(ctx);

    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.setValueAtTime(direction === 'next' ? 620 : 540, now);

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.Q.setValueAtTime(1.15, now);

    if (direction === 'next') {
      bandpass.frequency.setValueAtTime(1150, now);
      bandpass.frequency.exponentialRampToValueAtTime(2950, now + 0.11);
      bandpass.frequency.exponentialRampToValueAtTime(1450, now + duration);
    } else {
      bandpass.frequency.setValueAtTime(980, now);
      bandpass.frequency.exponentialRampToValueAtTime(2500, now + 0.11);
      bandpass.frequency.exponentialRampToValueAtTime(1250, now + duration);
    }

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.04); // soft lift rustle
    gain.gain.linearRampToValueAtTime(0.24, now + 0.12); // main flip swoosh peak
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.22); // paper settling
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    noise.connect(highpass);
    highpass.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(ctx.destination);

    noise.start(now, Math.random() * 0.06, duration);
    noise.stop(now + duration + 0.02);

    // 2. Soft crisp edge snap as the page finishes turning
    const snapNoise = ctx.createBufferSource();
    snapNoise.buffer = getNoiseBuffer(ctx);

    const snapFilter = ctx.createBiquadFilter();
    snapFilter.type = 'bandpass';
    snapFilter.frequency.setValueAtTime(direction === 'next' ? 3200 : 2800, now + 0.17);
    snapFilter.Q.setValueAtTime(1.8, now + 0.17);

    const snapGain = ctx.createGain();
    snapGain.gain.setValueAtTime(0.0001, now + 0.16);
    snapGain.gain.linearRampToValueAtTime(0.08, now + 0.195);
    snapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.27);

    snapNoise.connect(snapFilter);
    snapFilter.connect(snapGain);
    snapGain.connect(ctx.destination);

    snapNoise.start(now + 0.16, 0.05, 0.13);
    snapNoise.stop(now + 0.30);

    // 3. Very subtle paper settle thump
    const thumpOsc = ctx.createOscillator();
    thumpOsc.type = 'sine';
    thumpOsc.frequency.setValueAtTime(135, now + 0.20);
    thumpOsc.frequency.exponentialRampToValueAtTime(75, now + 0.28);

    const thumpGain = ctx.createGain();
    thumpGain.gain.setValueAtTime(0.0001, now + 0.19);
    thumpGain.gain.linearRampToValueAtTime(0.022, now + 0.21);
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.29);

    thumpOsc.connect(thumpGain);
    thumpGain.connect(ctx.destination);

    thumpOsc.start(now + 0.19);
    thumpOsc.stop(now + 0.30);
  } catch {
    // Ignore audio errors on restricted devices
  }
}
