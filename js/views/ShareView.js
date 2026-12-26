import { isTouch } from '../services/device.js';

/** Le panneau de partage, visible quand la personne a son année. */
export class ShareView {
  constructor(root) {
    this.title = root.querySelector('#share-title');
    this.message = root.querySelector('#video-message');
    this.progress = root.querySelector('#video-progress');
    this.videoButton = root.querySelector('#save-video');
    this.imageButton = root.querySelector('#save-image');
    this.restartButton = root.querySelector('#restart');
  }

  onSaveVideo(handler) { this.videoButton.addEventListener('click', handler); }
  onSaveImage(handler) { this.imageButton.addEventListener('click', handler); }
  onRestart(handler) { this.restartButton.addEventListener('click', handler); }

  showName(firstName) {
    this.title.textContent = firstName ? `Voilà ton année, ${firstName}` : 'Voilà ton année';
  }

  showProgress(ratio) {
    this.#show('Ta vidéo se prépare toute seule…', `${Math.floor(ratio * 100)}\u00a0%`);
    this.videoButton.disabled = true;
    this.progress.hidden = false;
    this.progress.value = ratio;
  }

  showReady() {
    this.#show('Ta vidéo est prête.', isTouch() ? 'Partager ma vidéo' : 'Télécharger ma vidéo');
  }

  showError() {
    this.#show('Ce navigateur ne sait pas fabriquer la vidéo. Essaie avec Chrome, Edge ou Safari à jour, ou partage les images.', 'Réessayer');
  }

  #show(message, label) {
    if (this.message.textContent !== message) this.message.textContent = message;
    this.videoButton.textContent = label;
    this.videoButton.disabled = false;
    this.progress.hidden = true;
  }
}
