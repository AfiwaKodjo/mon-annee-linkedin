/** L'accueil : le dépôt du fichier et le guide pour l'obtenir. */
export class WelcomeView {
  constructor(root) {
    this.root = root;
    this.dropZone = root.querySelector('#drop');
    this.fileInput = root.querySelector('#file');
    this.message = root.querySelector('#file-message');
    this.linkButton = root.querySelector('#send-link');
    this.inAppNotice = root.querySelector('#in-app');
  }

  onFile(handler) {
    this.fileInput.addEventListener('change', () => {
      const [file] = this.fileInput.files;
      this.fileInput.value = ''; // permet de rechoisir le même fichier
      if (file) handler(file);
    });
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

  onSendLink(handler) { this.linkButton.addEventListener('click', handler); }

  showMessage(text) {
    this.message.textContent = text;
    this.message.classList.remove('error');
  }

  showError(text) {
    this.message.textContent = text;
    this.message.classList.add('error');
    this.message.scrollIntoView({ block: 'nearest' });
  }

  showLinkMessage(text) { this.linkButton.textContent = text; }
  showInAppNotice() { this.inAppNotice.hidden = false; }
}
