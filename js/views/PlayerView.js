import { LAST_SCENE_EXTRA, SCENE_SECONDS, clamp } from './animation.js';

/** L'aperçu et sa barre de progression. */
export class PlayerView {
  constructor(root) {
    this.canvas = root.querySelector('#stage');
    this.segments = root.querySelector('#segments');
  }

  /** Toucher l'aperçu met en pause, retoucher relance. */
  onToggle(handler) { this.canvas.addEventListener('click', handler); }

  onSeek(handler) {
    this.segments.addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (button) handler(Number(button.dataset.index));
    });
  }

  showProgress(time, sceneCount) {
    if (this.segments.children.length !== sceneCount) {
      this.segments.innerHTML = Array.from({ length: sceneCount }, (_, i) =>
        `<button type="button" data-index="${i}" aria-label="Aller à la scène ${i + 1}"><i><b></b></i></button>`).join('');
    }
    [...this.segments.children].forEach((segment, i) => {
      const length = SCENE_SECONDS + (i === sceneCount - 1 ? LAST_SCENE_EXTRA : 0);
      segment.querySelector('b').style.width = `${100 * clamp((time - i * SCENE_SECONDS) / length)}%`;
    });
  }
}
