import { readXlsx } from './XlsxReader.js';
import { analyseStats } from './LinkedInStats.js';
import { EXAMPLE } from './example.js';

const STORAGE_KEY = 'mon-annee-linkedin';

/**
 * L'état de l'application : les statistiques, les textes et les réglages.
 * Il ne connaît ni la page ni le canvas. À chaque changement il émet
 * l'événement « change », et ce sont les contrôleurs qui réagissent.
 */
export class WrappedModel extends EventTarget {
  constructor({ portrait = false } = {}) {
    super();
    this.content = EXAMPLE;
    this.palette = 'flashy';
    this.portrait = portrait;
    this.photo = null; // jamais enregistrée
    this.#restore();
  }

  get stats() { return this.content.stats; }
  get isExample() { return this.content === EXAMPLE; }

  /** Lit le fichier exporté depuis LinkedIn et recalcule tout. */
  async importFile(file) {
    const { stats, firstName, profile } = analyseStats(await readXlsx(await file.arrayBuffer()), file.name);
    this.content = {
      stats,
      firstName,
      topLabels: stats.top.map((post) => post.label),
      goalIntro: 'Prochain titre',
      goal: '',
      goalDetail: '',
      link: profile,
    };
    this.#changed();
  }

  useExample() {
    this.content = EXAMPLE;
    this.#changed();
  }

  /** field : « goal », « firstName »... ou « topLabels.0 » à « topLabels.4 » */
  setText(field, value) {
    const [name, index] = field.split('.');
    if (index === undefined) {
      this.content = { ...this.content, [name]: value };
    } else {
      this.content = { ...this.content, topLabels: this.content.topLabels.with(Number(index), value) };
    }
    this.#changed();
  }

  setPalette(palette) { this.palette = palette; this.#changed(); }
  setPortrait(portrait) { this.portrait = portrait; this.#changed(); }
  setPhoto(photo) { this.photo = photo; this.#changed(); }

  #changed() {
    this.#save();
    this.dispatchEvent(new Event('change'));
  }

  /* Le stockage du navigateur peut être bloqué : dans ce cas on continue sans. */
  #save() {
    try {
      const { palette, portrait } = this;
      const content = this.isExample ? null : this.content;
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ content, palette, portrait }));
    } catch { /* rien à faire */ }
  }

  #restore() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved?.content?.stats) this.content = saved.content;
      this.palette = saved?.palette ?? this.palette;
      this.portrait = saved?.portrait ?? this.portrait;
    } catch { /* rien à faire */ }
  }
}
