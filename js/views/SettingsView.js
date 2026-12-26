import { isTouch } from '../services/device.js';

/** La colonne de droite : fichier et export. */
export class SettingsView {
  constructor(root) {
    this.root = root;
    this.dropZone = root.querySelector('#drop');
    this.inAppNotice = root.querySelector('#in-app');
    this.fileInput = root.querySelector('#file');
    this.fileMessage = root.querySelector('#file-message');
    this.exampleButton = root.querySelector('#example');
    this.videoMessage = root.querySelector('#video-message');
    this.videoProgress = root.querySelector('#video-progress');
    this.videoButton = root.querySelector('#save-video');
    this.imageButton = root.querySelector('#save-image');

    root.addEventListener('submit', (event) => event.preventDefault());
  }

  /** Met la page en accord avec le modèle. */
  render(model) {
    this.exampleButton.hidden = model.isExample;
  }

  onFile(handler) {
    this.fileInput.addEventListener('change', () => this.fileInput.files[0] && handler(this.fileInput.files[0]));
    window.addEventListener('dragover', (event) => {
      event.preventDefault();
      this.dropZone.classList.add('over');
    });
    window.addEventListener('dragleave', () => this.dropZone.classList.remove('over'));
    window.addEventListener('drop', (event) => {
      event.preventDefault();
      this.dropZone.classList.remove('over');
      if (event.dataTransfer.files[0]) handler(event.dataTransfer.files[0]);
    });
  }

  onExample(handler) { this.exampleButton.addEventListener('click', handler); }
  onSaveVideo(handler) { this.videoButton.addEventListener('click', handler); }
  onSaveImage(handler) { this.imageButton.addEventListener('click', handler); }

  /** Affiché seulement dans l'appli LinkedIn, avec un bouton pour copier l'adresse. */
  showInAppNotice() {
    this.inAppNotice.hidden = false;
    const button = this.inAppNotice.querySelector('button');
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(location.href);
        button.textContent = 'Lien copié';
      } catch {
        button.textContent = location.host + location.pathname; // copie refusée : on montre l'adresse
      }
    });
  }

  showFileMessage(text) { this.fileMessage.textContent = text; }

  /* ---------- état de la vidéo ---------- */

  showVideoIdle() { this.#showVideo('Regarde l’exemple, puis dépose ton fichier pour avoir la tienne.', 'Vidéo d’exemple'); }
  showVideoReady() { this.#showVideo('Ta vidéo est prête.', isTouch() ? 'Partager ma vidéo' : 'Télécharger ma vidéo'); }
  showVideoError() { this.#showVideo('Ce navigateur ne sait pas fabriquer la vidéo. Essaie avec Chrome, Edge ou Safari à jour, ou enregistre les images.', 'Réessayer'); }

  showVideoProgress(ratio) {
    this.#showVideo('Ta vidéo se prépare toute seule…', `${Math.floor(ratio * 100)}\u00a0%`);
    this.videoButton.disabled = true;
    this.videoProgress.hidden = false;
    this.videoProgress.value = ratio;
  }

  #showVideo(message, label) {
    if (this.videoMessage.textContent !== message) this.videoMessage.textContent = message;
    this.videoButton.textContent = label;
    this.videoButton.disabled = false;
    this.videoProgress.hidden = true;
  }
}
