'use client';

import { useGameStore } from './game-store';

/**
 * Match sounds made in the browser, so there are no files to load. Everything is scheduled on the
 * audio clock: `delay` lines a sound up with an animation without a timer.
 */
let context: AudioContext | null = null;

const audio = (): AudioContext | null => {
  if (useGameStore.getState().isMuted || typeof window === 'undefined' || !window.AudioContext) return null;
  context ??= new AudioContext();
  // Browsers start it suspended until a tap; every sound here follows one.
  if (context.state === 'suspended') void context.resume();
  return context;
};

/** A gain that jumps up and dies away. */
const envelope = (ctx: AudioContext, at: number, peak: number, attack: number, length: number) => {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(peak, at + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  gain.connect(ctx.destination);
  return gain;
};

type Tone = {
  readonly from: number;
  readonly to?: number;
  readonly length: number;
  readonly peak?: number;
  readonly delay?: number;
  readonly shape?: OscillatorType;
};

const tone = ({ from, to = from, length, peak = 0.2, delay = 0, shape = 'sine' }: Tone) => {
  const ctx = audio();
  if (!ctx) return;
  const at = ctx.currentTime + delay;
  const source = ctx.createOscillator();
  source.type = shape;
  source.frequency.setValueAtTime(from, at);
  source.frequency.exponentialRampToValueAtTime(to, at + length);
  source.connect(envelope(ctx, at, peak, 0.008, length));
  source.start(at);
  source.stop(at + length);
};

/** Filtered noise: a crowd when long and soft, leather or a net when short. */
const noise = ({
  length,
  pitch,
  peak = 0.2,
  delay = 0,
  attack = 0.01,
}: {
  readonly length: number;
  readonly pitch: number;
  readonly peak?: number;
  readonly delay?: number;
  readonly attack?: number;
}) => {
  const ctx = audio();
  if (!ctx) return;
  const at = ctx.currentTime + delay;
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let index = 0; index < samples.length; index += 1) samples[index] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = pitch;
  filter.Q.value = 0.8;
  source.connect(filter);
  filter.connect(envelope(ctx, at, peak, attack, length));
  source.start(at);
};

export const sounds = {
  kick: (delay = 0) => {
    tone({ from: 170, to: 55, length: 0.14, peak: 0.5, delay });
    noise({ length: 0.07, pitch: 1800, peak: 0.18, delay });
  },
  /** The net ripples and the crowd goes up. */
  cheer: (delay = 0) => {
    noise({ length: 0.25, pitch: 3200, peak: 0.12, delay });
    noise({ length: 1.6, pitch: 900, peak: 0.28, delay, attack: 0.25 });
    for (const [index, from] of [523, 659, 784].entries())
      tone({ from, length: 0.22, peak: 0.1, delay: delay + 0.05 + index * 0.09, shape: 'triangle' });
  },
  /** The crowd's "ohh". */
  groan: (delay = 0) => {
    noise({ length: 0.9, pitch: 380, peak: 0.22, delay, attack: 0.12 });
    tone({ from: 260, to: 130, length: 0.5, peak: 0.08, delay, shape: 'triangle' });
  },
  /** Gloves or a body in the way. */
  block: (delay = 0) => {
    tone({ from: 120, to: 60, length: 0.12, peak: 0.45, delay });
    noise({ length: 0.12, pitch: 700, peak: 0.25, delay });
  },
  /** The ring of the woodwork. */
  post: (delay = 0) => {
    tone({ from: 880, to: 860, length: 0.8, peak: 0.3, delay, shape: 'triangle' });
    tone({ from: 1330, to: 1300, length: 0.5, peak: 0.14, delay });
  },
  tap: (step = 0) => tone({ from: 330 + Math.min(step, 24) * 22, length: 0.08, peak: 0.12 }),
  whistle: () => {
    tone({ from: 2300, to: 2250, length: 0.14, peak: 0.08, shape: 'square' });
    tone({ from: 2300, to: 2250, length: 0.3, peak: 0.08, delay: 0.18, shape: 'square' });
  },
};

/** A short buzz on phones that can. */
export const buzz = (pattern: number | number[]) => {
  if (useGameStore.getState().isMuted) return;
  // iOS has no vibrate at all.
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(pattern);
};
