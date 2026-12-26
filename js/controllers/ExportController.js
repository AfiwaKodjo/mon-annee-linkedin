import { yearOf } from '../models/dates.js';
import { VideoRecorder } from '../services/VideoRecorder.js';
import { saveFile } from '../services/saveFile.js';
import { keepScreenOn } from '../services/device.js';

/** Création de la vidéo et de l'image à publier. */
export class ExportController {
  #video = null;

  constructor({ model, stage, view, player, music }) {
    Object.assign(this, { model, stage, view, player, music });
    this.recorder = new VideoRecorder();

    view.onRecord(() => (this.recorder.isRecording ? this.#cancel('Enregistrement annulé.') : this.#record()));
    view.onImage(() => this.#saveImage());
    view.onSave(() => this.#video && saveFile(this.#video.blob, this.#fileName(this.#video.extension)));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.recorder.isRecording) {
        this.#cancel('Enregistrement arrêté : la page n’était plus affichée. Relance-le en restant ici.');
      }
    });
  }

  async #record() {
    if (!VideoRecorder.supportedFormat()) {
      this.view.showExportMessage('Ce navigateur ne sait pas créer la vidéo. Essaie avec Chrome ou Edge sur un ordinateur.');
      return;
    }
    const { player, music, view } = this;
    player.pause();
    player.locked = true;
    player.time = 0;
    player.refresh();
    player.onEnd = () => this.recorder.finish();
    view.setRecording(true);
    view.showExportMessage('Enregistrement en cours, reste sur cette page…');

    const audio = music.createDestination();
    const finished = this.recorder.start(this.stage.canvas, audio.stream);
    music.play(player.duration, audio);
    player.play(0);

    const letScreenSleep = await keepScreenOn();
    const video = await finished;
    letScreenSleep();
    player.onEnd = null;
    player.locked = false;
    music.stop();
    view.setRecording(false);
    player.play(0); // l'aperçu repart
    if (!video) return;
    if (this.#video) URL.revokeObjectURL(this.#video.url);
    this.#video = { ...video, url: URL.createObjectURL(video.blob) };
    view.showVideo(this.#video.url);
    view.showExportMessage('Ta vidéo est prête.');
  }

  #cancel(message) {
    this.player.pause();
    this.recorder.cancel();
    this.view.showExportMessage(message);
  }

  #saveImage() {
    if (this.recorder.isRecording) return;
    this.player.showLastFrame();
    this.stage.canvas.toBlob((blob) => {
      this.player.play(0);
      saveFile(blob, this.#fileName('png'));
    });
  }

  #fileName(extension) {
    return `mon-annee-linkedin-${yearOf(this.model.stats.to)}.${extension}`;
  }
}
