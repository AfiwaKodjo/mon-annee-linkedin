const FORMATS = [
  'video/mp4;codecs=avc1.640028,mp4a.40.2', // le mieux accepté par LinkedIn
  'video/mp4',
  'video/webm;codecs=vp9,opus',
  'video/webm',
];

/** Filme un canvas (avec le son) et rend un fichier vidéo. */
export class VideoRecorder {
  #recorder = null;
  #cancelled = false;

  static supportedFormat() {
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) return null;
    return FORMATS.find((format) => MediaRecorder.isTypeSupported(format)) || null;
  }

  get isRecording() { return this.#recorder !== null; }

  /** @returns {Promise<{blob: Blob, extension: string} | null>} null si annulé */
  start(canvas, audioStream) {
    const format = VideoRecorder.supportedFormat();
    const stream = canvas.captureStream(30);
    audioStream.getAudioTracks().forEach((track) => stream.addTrack(track));

    const chunks = [];
    const recorder = new MediaRecorder(stream, { mimeType: format, videoBitsPerSecond: 12_000_000 });
    this.#recorder = recorder;
    this.#cancelled = false;

    return new Promise((resolve) => {
      recorder.addEventListener('dataavailable', ({ data }) => data.size && chunks.push(data));
      recorder.addEventListener('stop', () => {
        this.#recorder = null;
        stream.getTracks().forEach((track) => track.stop());
        const type = format.split(';')[0];
        resolve(this.#cancelled ? null : { blob: new Blob(chunks, { type }), extension: type.split('/')[1] });
      });
      recorder.start(1000);
    });
  }

  finish() { this.#recorder?.stop(); }

  cancel() {
    this.#cancelled = true;
    this.finish();
  }
}
