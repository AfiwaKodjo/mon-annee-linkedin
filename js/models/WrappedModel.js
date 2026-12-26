import { readXlsx } from './XlsxReader.js';
import { analyseStats } from './LinkedInStats.js';

const STORAGE_KEY = 'mon-annee-linkedin-v2';

/**
 * L'état de l'application : les données de la personne, ou rien tant qu'elle
 * n'a pas déposé son fichier. Il ne connaît ni la page ni le canvas.
 * À chaque changement il émet l'événement « change ».
 */
export class WrappedModel extends EventTarget {
  constructor({ portrait = false } = {}) {
    super();
    this.content = null;
    this.portrait = portrait; // choisi selon l'appareil, voir app.js
    this.#restore();
  }

  /** Faux à l'arrivée : la page montre alors la bande-annonce mystère. */
  get hasStats() { return this.content !== null; }
  get stats() { return this.content?.stats ?? null; }

  /** Lit le fichier exporté depuis LinkedIn et calcule tout. */
  async importFile(file) {
    const { stats, firstName, profile } = analyseStats(await readXlsx(await file.arrayBuffer()), file.name);
    this.content = {
      stats,
      firstName,
      topLabels: stats.top.map((post) => post.label),
      link: profile,
    };
    this.#changed();
  }

  /** Oublie les données de la personne, y compris sur son appareil. */
  clear() {
    this.content = null;
    this.#changed();
  }

  #changed() {
    this.#save();
    this.dispatchEvent(new Event('change'));
  }

  /* Le stockage du navigateur peut être bloqué : dans ce cas on continue sans. */
  #save() {
    try {
      if (this.content) localStorage.setItem(STORAGE_KEY, JSON.stringify(this.content));
      else localStorage.removeItem(STORAGE_KEY);
    } catch { /* rien à faire */ }
  }

  #restore() {
    try {
      this.content = JSON.parse(localStorage.getItem(STORAGE_KEY));
    } catch { /* rien à faire */ }
  }
}
