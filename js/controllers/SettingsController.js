/** Fichier LinkedIn, style et textes : transmet les actions au modèle. */
export class SettingsController {
  constructor({ model, view, player }) {
    Object.assign(this, { model, view, player });

    view.onFile((file) => this.#import(file));
    view.onExample(() => {
      model.useExample();
      view.showFileMessage('');
      player.play(0);
    });
    view.onPalette((palette) => model.setPalette(palette));
    view.onFormat((portrait) => model.setPortrait(portrait));
    view.onPhoto((file) => this.#setPhoto(file));
    view.onText((field, value) => {
      model.setText(field, value);
      player.showScene(field.startsWith('topLabels') ? 'topPosts' : 'recap');
    });
  }

  async #import(file) {
    if (this.player.locked) return;
    this.view.showFileMessage('Lecture du fichier…');
    try {
      await this.model.importFile(file);
      const { impressions, postCount } = this.model.stats;
      this.view.showFileMessage(`C’est lu : ${impressions.toLocaleString('fr-FR')} impressions, ${postCount} posts. Regarde l’aperçu !`);
      this.player.play(0);
    } catch (error) {
      console.warn(error);
      this.view.showFileMessage('Je n’arrive pas à lire ce fichier. Il faut le .xlsx exporté depuis tes statistiques LinkedIn, période de 365 jours.');
    }
  }

  async #setPhoto(file) {
    try {
      this.model.setPhoto(file ? await createImageBitmap(file) : null);
    } catch {
      this.view.showFileMessage('Cette photo ne s’ouvre pas. Essaie un JPG ou un PNG.');
    }
  }
}
