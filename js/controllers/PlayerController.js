import { SCENE_SECONDS } from '../views/animation.js';

/** L'animation démarre et tourne en boucle toute seule. Garde la position dans l'animation. */
export class PlayerController {
  #startedAt = 0;
  #resumeOnReturn = false;

  constructor({ model, stage, view }) {
    Object.assign(this, { model, stage, view });
    this.time = 0;
    this.playing = false;
    this.locked = false; // vrai pendant un enregistrement
    this.onEnd = null; // si défini, remplace la lecture en boucle

    view.onToggle(() => this.locked || (this.playing ? this.pause() : this.play()));
    view.onSeek((index) => this.locked || this.seek(index * SCENE_SECONDS));
    document.addEventListener('visibilitychange', () => {
      if (this.locked) return;
      if (document.hidden) {
        this.#resumeOnReturn = this.playing;
        this.pause();
      } else if (this.#resumeOnReturn) {
        this.play();
      }
    });
  }

  get duration() { return this.stage.duration(this.model); }

  play(from = this.time) {
    this.time = from >= this.duration - 0.05 ? 0 : from;
    this.#startedAt = seconds() - this.time;
    this.playing = true;
    requestAnimationFrame(() => this.#tick());
  }

  pause() {
    this.playing = false;
  }

  seek(time) {
    const wasPlaying = this.playing;
    this.pause();
    this.time = time;
    this.refresh();
    if (wasPlaying) this.play();
  }

  /** Arrête l'aperçu sur une scène, une fois ses animations finies. */
  showScene(id) {
    const index = this.stage.scenes(this.model).findIndex((scene) => scene.id === id);
    if (index < 0) return;
    this.pause();
    this.time = (index + 0.8) * SCENE_SECONDS;
    this.refresh();
  }

  showLastFrame() {
    this.pause();
    this.time = this.duration - 0.02;
    this.refresh();
  }

  refresh() {
    this.stage.render(Math.min(this.time, this.duration - 0.01), this.model);
    this.view.showProgress(this.time, this.stage.scenes(this.model).length);
  }

  #tick() {
    if (!this.playing) return;
    this.time = seconds() - this.#startedAt;
    if (this.time >= this.duration) {
      if (this.onEnd) {
        this.time = this.duration;
        this.refresh();
        this.pause();
        this.onEnd();
        return;
      }
      this.play(0);
      return;
    }
    this.refresh();
    requestAnimationFrame(() => this.#tick());
  }
}

const seconds = () => performance.now() / 1000;
