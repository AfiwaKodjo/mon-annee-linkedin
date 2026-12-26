import { BEAT } from '../views/animation.js';

/** Musique originale générée par le navigateur : aucun fichier audio, aucun droit à payer. */
export class Music {
  #context = null;
  #output = null;

  /** Le navigateur n'autorise le son qu'après un clic : on crée le contexte à ce moment-là. */
  get context() {
    this.#context ??= new AudioContext();
    return this.#context;
  }

  createDestination() { return this.context.createMediaStreamDestination(); }

  stop() {
    this.#output?.disconnect();
    this.#output = null;
  }

  /** Joue de `from` à `end` (secondes) vers les sorties données. */
  play(from, end, destinations = [this.context.destination]) {
    const { context } = this;
    context.resume();
    this.stop();
    this.#output = context.createGain();
    this.#output.gain.value = 0.5;
    destinations.forEach((destination) => this.#output.connect(destination));

    const origin = context.currentTime + 0.06 - from;
    const noise = this.#createNoise();
    const half = BEAT / 2;
    const bassNotes = [45, 41, 48, 43]; // la, fa, do, sol
    const arpeggio = [0, 7, 12, 16, 19, 16, 12, 7];

    for (let n = 0; n * half < end - 0.5; n++) {
      if (n * half < from) continue;
      const when = origin + n * half;
      const step = n % 8;
      const root = bassNotes[Math.floor(n / 8) % 4];
      const isMinor = root === 45;

      if (step % 2 === 0) this.#tone('sine', 150, when, 0.22, 0.9, 42); // grosse caisse
      if (step % 4 === 2) this.#hiss(noise, when, 0.1, 0.4, 1500); // caisse claire
      if (n % 2) this.#hiss(noise, when, 0.05, 0.22, 7000); // charleston
      if (step !== 0) this.#tone('triangle', frequency(root - 12 + (step === 5 ? 12 : 0)), when, half * 0.9, 0.5);

      let interval = arpeggio[(step * 3) % 8];
      if (isMinor && interval === 16) interval = 15;
      this.#tone('square', frequency(root + 12 + interval), when, half * 0.8, 0.075);

      if (step === 0 || step === 3) {
        [0, isMinor ? 3 : 4, 7].forEach((note) => this.#tone('sawtooth', frequency(root + 12 + note), when, 0.3, 0.07));
      }
    }
  }

  #tone(type, from, when, duration, volume, to = null) {
    const oscillator = this.context.createOscillator();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from, when);
    if (to) oscillator.frequency.exponentialRampToValueAtTime(to, when + duration);
    oscillator.connect(this.#envelope(when, duration, volume));
    oscillator.start(when);
    oscillator.stop(when + duration + 0.02);
  }

  #hiss(buffer, when, duration, volume, minFrequency) {
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    const filter = this.context.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = minFrequency;
    source.connect(filter).connect(this.#envelope(when, duration, volume));
    source.start(when);
    source.stop(when + duration);
  }

  /** Volume qui part fort et s'éteint. */
  #envelope(when, duration, volume) {
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(volume, when);
    gain.gain.exponentialRampToValueAtTime(0.001, when + duration);
    gain.connect(this.#output);
    return gain;
  }

  #createNoise() {
    const { sampleRate } = this.context;
    const buffer = this.context.createBuffer(1, sampleRate * 0.1, sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    return buffer;
  }
}

/** Numéro de note MIDI → fréquence en Hz (69 = la 440) */
const frequency = (note) => 440 * 2 ** ((note - 69) / 12);
