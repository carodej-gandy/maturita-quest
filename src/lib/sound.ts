// Všechny zvuky syntetizuje Web Audio API, žádné soubory.
let context: AudioContext | null = null;
let muted = false;

export function setMuted(value: boolean): void {
  muted = value;
}

interface Tone {
  freq: number;
  at?: number;
  len?: number;
  type?: OscillatorType;
  gain?: number;
  slideTo?: number;
}

function play(...tones: Tone[]): void {
  if (muted || typeof AudioContext === 'undefined') return;
  context ??= new AudioContext();
  if (context.state === 'suspended') void context.resume();
  for (const { freq, at = 0, len = 0.15, type = 'sine', gain = 0.14, slideTo } of tones) {
    const start = context.currentTime + at;
    const osc = context.createOscillator();
    const amp = context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + len);
    amp.gain.setValueAtTime(0.0001, start);
    amp.gain.exponentialRampToValueAtTime(gain, start + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + len);
    osc.connect(amp).connect(context.destination);
    osc.start(start);
    osc.stop(start + len + 0.05);
  }
}

export const sound = {
  click: () => play({ freq: 520, len: 0.05, type: 'square', gain: 0.035 }),
  flip: () => play({ freq: 300, slideTo: 620, len: 0.09, type: 'triangle', gain: 0.08 }),
  /** Tón stoupá s kombem. */
  correct: (combo: number) => {
    const base = 523.25 * 2 ** (Math.min(combo, 14) / 12);
    play({ freq: base, len: 0.11, type: 'triangle', gain: 0.16 }, { freq: base * 1.5, at: 0.08, len: 0.2, type: 'triangle', gain: 0.13 });
    if (combo >= 10) play({ freq: base * 2, at: 0.16, len: 0.22, type: 'sawtooth', gain: 0.05 });
  },
  wrong: () => play({ freq: 220, slideTo: 140, len: 0.24, gain: 0.12 }),
  coin: () => play({ freq: 988, len: 0.08, type: 'square', gain: 0.06 }, { freq: 1319, at: 0.07, len: 0.24, type: 'square', gain: 0.06 }),
  levelUp: () =>
    play(
      ...[523, 659, 784, 1047].map((freq, i) => ({ freq, at: i * 0.11, len: 0.18, type: 'square' as const, gain: 0.08 })),
      { freq: 1047, at: 0.46, len: 0.6, type: 'triangle', gain: 0.14 },
      { freq: 1319, at: 0.46, len: 0.6, type: 'triangle', gain: 0.1 },
      { freq: 1568, at: 0.46, len: 0.6, type: 'triangle', gain: 0.08 },
    ),
  tick: () => play({ freq: 1100, len: 0.035, type: 'square', gain: 0.04 }),
  hit: () => play({ freq: 160, slideTo: 60, len: 0.18, type: 'sawtooth', gain: 0.12 }),
  victory: () =>
    play(
      ...[392, 523, 659, 784, 659, 784, 1047].map((freq, i) => ({ freq, at: i * 0.1, len: 0.2, type: 'triangle' as const })),
    ),
};
