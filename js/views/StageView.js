import { Pen } from './Pen.js';
import { COLORS } from './palettes.js';
import { SCENES, TEASER_SCENES } from './scenes/index.js';
import { LAST_SCENE_EXTRA, SCENE_SECONDS, clamp, easeOut, progress } from './animation.js';

const SIZES = {
  landscape: { width: 1920, height: 1080 },
  portrait: { width: 1080, height: 1350 },
};
const UNIT = 1080; // toutes les tailles sont calculées à partir de cette base

/** Dessine l'animation à un instant donné. Ne garde aucun état de lecture. */
export class StageView {
  constructor(canvas) {
    this.canvas = canvas;
    this.pen = new Pen(canvas.getContext('2d'));
  }

  async loadFonts() {
    await Promise.all([document.fonts.load('900 40px Unbounded'), document.fonts.load('700 40px Onest')]);
    this.pen.forgetSizes();
  }

  /** Sans fichier : la bande-annonce. Avec : les scènes qui ont des données. */
  scenes(model) {
    if (!model.content) return TEASER_SCENES;
    return SCENES.filter((scene) => scene.isAvailable(model.content));
  }

  duration(model) {
    return this.scenes(model).length * SCENE_SECONDS + LAST_SCENE_EXTRA;
  }

  render(time, model) {
    const { width, height } = model.portrait ? SIZES.portrait : SIZES.landscape;
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }

    const scenes = this.scenes(model);
    const index = Math.min(scenes.length - 1, Math.floor(time / SCENE_SECONDS));
    const sceneTime = time - index * SCENE_SECONDS;
    const frame = {
      pen: this.pen,
      content: model.content,
      stats: model.stats,
      colors: COLORS,
      portrait: model.portrait,
      width,
      height,
      unit: UNIT,
      margin: UNIT * 0.075,
    };

    const entering = easeOut(progress(sceneTime, 0, 0.5));
    if (index > 0 && entering < 1) {
      scenes[index - 1].draw({ ...frame, time: SCENE_SECONDS + sceneTime });
      this.pen.isolated(() => {
        this.#clipTransition(index, entering, width, height);
        scenes[index].draw({ ...frame, time: sceneTime });
      });
    } else {
      scenes[index].draw({ ...frame, time: sceneTime });
    }
  }

  /** Trois transitions à tour de rôle : rond, diagonale, bandes. */
  #clipTransition(index, amount, width, height) {
    const { ctx } = this.pen;
    ctx.beginPath();
    if (index % 3 === 1) {
      ctx.arc(width / 2, height / 2, (Math.hypot(width, height) / 2) * amount, 0, 2 * Math.PI);
    } else if (index % 3 === 2) {
      const slant = height * 0.35;
      const edge = (width + slant) * amount;
      ctx.moveTo(0, 0);
      ctx.lineTo(edge, 0);
      ctx.lineTo(edge - slant, height);
      ctx.lineTo(0, height);
    } else {
      for (let i = 0; i < 6; i++) {
        const grown = easeOut(clamp(amount * 1.6 - i * 0.12));
        ctx.rect((i * width) / 6 - 1, i % 2 ? 0 : height * (1 - grown), width / 6 + 2, height * grown);
      }
    }
    ctx.clip();
  }
}
