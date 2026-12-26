import { PALETTES } from './palettes.js';

/** La colonne de réglages : fichier, style, textes, export. */
export class SettingsView {
  constructor(root) {
    this.root = root;
    this.dropZone = root.querySelector('#drop');
    this.inAppNotice = root.querySelector('#in-app');
    this.fileInput = root.querySelector('#file');
    this.fileMessage = root.querySelector('#file-message');
    this.exampleButton = root.querySelector('#example');
    this.palettes = root.querySelector('#palettes');
    this.landscapeButton = root.querySelector('#landscape');
    this.portraitButton = root.querySelector('#portrait');
    this.personal = root.querySelector('#personal');
    this.photoInput = root.querySelector('#photo');
    this.recordButton = root.querySelector('#record');
    this.imageButton = root.querySelector('#image');
    this.exportMessage = root.querySelector('#export-message');
    this.result = root.querySelector('#result');
    this.video = root.querySelector('#video');
    this.saveButton = root.querySelector('#save');

    this.palettes.innerHTML = Object.entries(PALETTES).map(([id, palette]) => `
      <button type="button" data-palette="${id}">${palette.label}
        ${['main', 'accent', 'warm', 'deep'].map((name) => `<span class="dot" style="background:${palette[name]}"></span>`).join('')}
      </button>`).join('');
    root.addEventListener('submit', (event) => event.preventDefault());
  }

  /** Met les champs et les boutons en accord avec le modèle. */
  render(model) {
    for (const input of this.personal.querySelectorAll('[data-field]')) {
      const [name, index] = input.dataset.field.split('.');
      const value = index === undefined ? model.content[name] : model.content.topLabels[index];
      if (input.value !== (value ?? '')) input.value = value ?? '';
      if (index !== undefined) input.closest('label').hidden = value === undefined;
    }
    for (const button of this.palettes.children) button.ariaPressed = String(button.dataset.palette === model.palette);
    this.landscapeButton.ariaPressed = String(!model.portrait);
    this.portraitButton.ariaPressed = String(model.portrait);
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
  onPhoto(handler) { this.photoInput.addEventListener('change', () => handler(this.photoInput.files[0])); }
  onRecord(handler) { this.recordButton.addEventListener('click', handler); }
  onImage(handler) { this.imageButton.addEventListener('click', handler); }
  onSave(handler) { this.saveButton.addEventListener('click', handler); }

  onPalette(handler) {
    this.palettes.addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (button) handler(button.dataset.palette);
    });
  }

  onFormat(handler) {
    this.landscapeButton.addEventListener('click', () => handler(false));
    this.portraitButton.addEventListener('click', () => handler(true));
  }

  /** handler(champ, valeur) */
  onText(handler) {
    this.personal.addEventListener('input', ({ target }) => {
      if (target.dataset.field) handler(target.dataset.field, target.value);
    });
  }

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
