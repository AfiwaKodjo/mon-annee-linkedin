import { BEAT } from '../views/animation.js';

const BASS_NOTES = [45, 41, 48, 43]; // la, fa, do, sol
const ARPEGGIO = [0, 7, 12, 16, 19, 16, 12, 7];

/**
 * Musique originale calculée par le navigateur : aucun fichier audio, aucun droit à payer.
 * @returns {Promise<Float32Array>} le son, prêt à mettre dans la vidéo
 */
export async function renderMusic(duration, sampleRate) {
  const context = new OfflineAudioContext(1, Math.ceil(duration * sampleRate), sampleRate);
  const noise = createNoise(context);
  const half = BEAT / 2;

  for (let n = 0; n * half < duration - 0.5; n++) {
    const when = n * half;
    const step = n % 8;
    const root = BASS_NOTES[Math.floor(n / 8) % 4];
    const isMinor = root === 45;

    if (step % 2 === 0) tone(context, 'sine', 150, when, 0.22, 0.9, 42); // grosse caisse
    if (step % 4 === 2) hiss(context, noise, when, 0.1, 0.4, 1500); // caisse claire
    if (n % 2) hiss(context, noise, when, 0.05, 0.22, 7000); // charleston
    if (step !== 0) tone(context, 'triangle', frequency(root - 12 + (step === 5 ? 12 : 0)), when, half * 0.9, 0.5);

    let interval = ARPEGGIO[(step * 3) % 8];
    if (isMinor && interval === 16) interval = 15;
    tone(context, 'square', frequency(root + 12 + interval), when, half * 0.8, 0.075);

    if (step === 0 || step === 3) {
      [0, isMinor ? 3 : 4, 7].forEach((note) => tone(context, 'sawtooth', frequency(root + 12 + note), when, 0.3, 0.07));
    }
  }

  const samples = (await context.startRendering()).getChannelData(0);
  return normalize(samples, 0.8);
}

function tone(context, type, from, when, duration, volume, to = null) {
  const oscillator = context.createOscillator();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(from, when);
  if (to) oscillator.frequency.exponentialRampToValueAtTime(to, when + duration);
  oscillator.connect(envelope(context, when, duration, volume));
  oscillator.start(when);
  oscillator.stop(when + duration + 0.02);
}

function hiss(context, buffer, when, duration, volume, minFrequency) {
  const source = context.createBufferSource();
  source.buffer = buffer;
  const filter = context.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = minFrequency;
  source.connect(filter).connect(envelope(context, when, duration, volume));
  source.start(when);
  source.stop(when + duration);
}

/** Volume qui part fort et s'éteint. */
function envelope(context, when, duration, volume) {
  const gain = context.createGain();
  gain.gain.setValueAtTime(volume, when);
  gain.gain.exponentialRampToValueAtTime(0.001, when + duration);
  gain.connect(context.destination);
  return gain;
}

function createNoise(context) {
  const buffer = context.createBuffer(1, context.sampleRate * 0.1, context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  return buffer;
}

/** Règle le volume pour que le passage le plus fort atteigne `peak`. */
function normalize(samples, peak) {
  const loudest = samples.reduce((max, sample) => Math.max(max, Math.abs(sample)), 0) || 1;
  return samples.map((sample) => (sample / loudest) * peak);
}

/** Numéro de note MIDI → fréquence en Hz (69 = la 440) */
const frequency = (note) => 440 * 2 ** ((note - 69) / 12);
