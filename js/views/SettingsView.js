/** La colonne de droite : fichier et export. */
export class SettingsView {
  constructor(root) {
    this.root = root;
    this.dropZone = root.querySelector('#drop');
    this.inAppNotice = root.querySelector('#in-app');
    this.fileInput = root.querySelector('#file');
    this.fileMessage = root.querySelector('#file-message');
    this.exampleButton = root.querySelector('#example');
    this.recordButton = root.querySelector('#record');
    this.imageButton = root.querySelector('#image');
    this.exportMessage = root.querySelector('#export-message');
    this.result = root.querySelector('#result');
    this.video = root.querySelector('#video');
    this.saveButton = root.querySelector('#save');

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
  onRecord(handler) { this.recordButton.addEventListener('click', handler); }
  onImage(handler) { this.imageButton.addEventListener('click', handler); }
  onSave(handler) { this.saveButton.addEventListener('click', handler); }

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
  showExportMessage(text) { this.exportMessage.textContent = text; }

  /** Pendant l'enregistrement, on bloque ce qui changerait la vidéo. */
  setRecording(recording) {
    this.recordButton.textContent = recording ? 'Annuler' : 'Créer ma vidéo';
    for (const block of this.root.querySelectorAll('[data-lock]')) block.inert = recording;
    if (recording) this.result.hidden = true;
  }

  showVideo(url) {
    this.video.src = url;
    this.result.hidden = false;
  }
}
