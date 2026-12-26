import { sendLink } from '../services/sendLink.js';

/** Reçoit le fichier, le donne au modèle, et aide ceux qui ne l'ont pas encore. */
export class WelcomeController {
  constructor({ model, view, player }) {
    Object.assign(this, { model, view, player });
    view.onFile((file) => this.#import(file));
    view.onSendLink(async () => view.showLinkMessage(await sendLink()));
  }

  async #import(file) {
    this.view.showMessage('Ouverture de ton année…');
    try {
      await this.model.importFile(file);
      this.view.showMessage('');
      this.player.play(0);
      window.scrollTo(0, 0);
    } catch (error) {
      console.warn(error);
      this.view.showMessage('Je n’arrive pas à lire ce fichier. Il faut le .xlsx exporté depuis tes statistiques LinkedIn, période de 365 jours.');
    }
  }
}
