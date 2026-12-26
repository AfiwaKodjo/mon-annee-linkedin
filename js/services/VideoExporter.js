import { ArrayBufferTarget, Muxer } from '../vendor/mp4-muxer.js';
import { renderMusic } from './soundtrack.js';

const FPS = 30;
const SAMPLE_RATE = 48000;

/* Du mieux accepté par LinkedIn au moins bien : on prend le premier que l'appareil sait faire. */
const VIDEO_CODECS = [
  { codec: 'avc1.640028', name: 'avc' },
  { codec: 'avc1.42E028', name: 'avc' },
  { codec: 'vp09.00.40.08', name: 'vp9' },
];
const AUDIO_CODECS = [
  { codec: 'mp4a.40.2', name: 'aac' },
  { codec: 'opus', name: 'opus' },
];

/**
 * Fabrique la vidéo image par image, sans la jouer : c'est plus rapide que de la filmer
 * et ça continue même si on change d'onglet.
 *
 * @param {object} options
 * @param {HTMLCanvasElement} options.canvas où l'on dessine
 * @param {(time: number) => void} options.drawAt dessine l'image à cet instant
 * @param {number} options.duration en secondes
 * @param {(ratio: number) => void} options.onProgress de 0 à 1
 * @param {AbortSignal} options.signal pour abandonner en cours de route
 * @returns {Promise<Blob>}
 */
export async function exportVideo({ canvas, drawAt, duration, onProgress, signal }) {
  drawAt(0); // donne sa taille au canvas
  const { width, height } = canvas;
  const video = await firstSupported(window.VideoEncoder, VIDEO_CODECS, { width, height, bitrate: 8_000_000, framerate: FPS });
  if (!video) throw new Error('Ce navigateur ne sait pas fabriquer de vidéo');
  const audio = await firstSupported(window.AudioEncoder, AUDIO_CODECS, { sampleRate: SAMPLE_RATE, numberOfChannels: 1, bitrate: 128_000 });

  const target = new ArrayBufferTarget();
  const muxer = new Muxer({
    target,
    fastStart: 'in-memory',
    video: { codec: video.name, width, height, frameRate: FPS },
    ...(audio && { audio: { codec: audio.name, sampleRate: SAMPLE_RATE, numberOfChannels: 1 } }),
  });

  if (audio) await encodeMusic(muxer, audio.config, duration);
  await encodeFrames(muxer, video.config, { canvas, drawAt, duration, onProgress, signal });
  muxer.finalize();
  return new Blob([target.buffer], { type: 'video/mp4' });
}

async function encodeFrames(muxer, config, { canvas, drawAt, duration, onProgress, signal }) {
  const { encoder, failure } = createEncoder(VideoEncoder, (chunk, meta) => muxer.addVideoChunk(chunk, meta), config);
  const total = Math.floor(duration * FPS);
  try {
    for (let i = 0; i < total; i++) {
      signal.throwIfAborted();
      drawAt(i / FPS);
      const frame = new VideoFrame(canvas, { timestamp: (i * 1e6) / FPS, duration: 1e6 / FPS });
      encoder.encode(frame, { keyFrame: i % (FPS * 2) === 0 });
      frame.close();
      onProgress((i + 1) / total);
      do {
        await nextTask(); // laisse la page respirer et l'encodeur rattraper son retard
        if (failure.error) throw failure.error;
      } while (encoder.encodeQueueSize > 4);
    }
    await encoder.flush();
  } finally {
    if (encoder.state !== 'closed') encoder.close();
  }
}

async function encodeMusic(muxer, config, duration) {
  const { encoder, failure } = createEncoder(AudioEncoder, (chunk, meta) => muxer.addAudioChunk(chunk, meta), config);
  const samples = await renderMusic(duration, SAMPLE_RATE);
  const size = SAMPLE_RATE / 10;
  for (let start = 0; start < samples.length; start += size) {
    const data = samples.slice(start, start + size);
    const block = new AudioData({
      format: 'f32-planar',
      sampleRate: SAMPLE_RATE,
      numberOfChannels: 1,
      numberOfFrames: data.length,
      timestamp: (start * 1e6) / SAMPLE_RATE,
      data,
    });
    encoder.encode(block);
    block.close();
  }
  await encoder.flush();
  encoder.close();
  if (failure.error) throw failure.error;
}

function createEncoder(Encoder, output, config) {
  const failure = { error: null };
  const encoder = new Encoder({ output, error: (error) => { failure.error = error; } });
  encoder.configure(config);
  return { encoder, failure };
}

async function firstSupported(Encoder, codecs, settings) {
  if (!Encoder) return null;
  for (const { codec, name } of codecs) {
    const config = { ...settings, codec };
    const answer = await Encoder.isConfigSupported(config).catch(() => null);
    if (answer?.supported) return { name, config };
  }
  return null;
}

/** Comme setTimeout(0), mais sans être ralenti quand l'onglet est caché. */
function nextTask() {
  return new Promise((resolve) => {
    const { port1, port2 } = new MessageChannel();
    port1.onmessage = () => { port1.close(); resolve(); };
    port2.postMessage(null);
  });
}
