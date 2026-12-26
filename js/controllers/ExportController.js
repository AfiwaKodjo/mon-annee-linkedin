import { yearOf } from '../models/dates.js';
import { SCENE_SECONDS } from '../views/animation.js';
import { StageView } from '../views/StageView.js';
import { exportVideo } from '../services/VideoExporter.js';
import { saveFile } from '../services/saveFile.js';

/**
 * Prépare la vidéo en arrière-plan dès qu'une personne a déposé son fichier,
 * pour qu'elle n'ait plus qu'à la partager.
 */
export class ExportController {
  #video = null; // la vidéo prête, ou null
  #job = null; // la préparation en cours, ou null

  constructor({ model, view, player }) {
    Object.assign(this, { model, view, player });
    view.onSaveVideo(() => this.#saveVideo());
    view.onSaveImage(() => this.#saveImage());
    model.addEventListener('change', () => this.reset());
  }

  /** Nouvelles données : l'ancienne vidéo ne vaut plus rien. */
  reset() {
    this.#job?.abort();
    this.#job = null;
    this.#video = null;
    this.view.showVideoIdle();
    if (!this.model.isExample) this.#prepare(); // l'exemple attend qu'on le demande
  }

  async #saveVideo() {
    if (!this.#video) await this.#prepare();
    else await saveFile(this.#video, this.#fileName('mp4'));
  }

  async #prepare() {
    const job = new AbortController();
    this.#job = job;
    this.view.showVideoProgress(0);
    try {
      const { stage, snapshot } = this.#createStage();
      const video = await exportVideo({
        canvas: stage.canvas,
        drawAt: (time) => stage.render(time, snapshot),
        duration: stage.duration(snapshot),
        onProgress: (ratio) => this.#job === job && this.view.showVideoProgress(ratio),
        signal: job.signal,
      });
      if (this.#job !== job) return;
      this.#video = video;
      this.view.showVideoReady();
    } catch (error) {
      if (this.#job !== job) return; // abandonnée : une autre a pris la suite
      console.warn(error);
      this.view.showVideoError();
    }
  }

  /** L'image de la scène affichée, une fois ses animations finies. */
  #saveImage() {
    const { stage, snapshot } = this.#createStage();
    stage.render((this.player.sceneIndex + 0.8) * SCENE_SECONDS, snapshot);
    stage.canvas.toBlob((blob) => saveFile(blob, this.#fileName('png')));
  }

  /** Une scène à part, pour ne pas déranger l'aperçu, avec une copie figée des données. */
  #createStage() {
    const { content, stats, portrait } = this.model;
    return { stage: new StageView(document.createElement('canvas')), snapshot: { content, stats, portrait } };
  }

  #fileName(extension) {
    return `mon-annee-linkedin-${yearOf(this.model.stats.to)}.${extension}`;
  }
}
