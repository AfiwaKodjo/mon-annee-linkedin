import { formatNumber } from '../models/dates.js';
import { easeOut, progress } from './animation.js';

/** Les outils de dessin partagés par toutes les scènes. */
export class Pen {
  #fitCache = new Map();

  constructor(context) {
    this.ctx = context;
  }

  setFont(size, plain = false) {
    this.ctx.font = plain
      ? `700 ${size}px Onest, sans-serif`
      : `900 ${size}px Unbounded, Onest, sans-serif`;
  }

  /* ---------- formes ---------- */

  rect(color, x, y, width, height, radius = 0) {
    this.ctx.fillStyle = color;
    this.ctx.beginPath();
    this.ctx.roundRect(x, y, Math.max(0, width), Math.max(0, height), radius);
    this.ctx.fill();
  }

  circle(color, x, y, radius) {
    this.ctx.fillStyle = color;
    this.ctx.beginPath();
    this.ctx.arc(x, y, Math.max(0, radius), 0, 2 * Math.PI);
    this.ctx.fill();
  }

  /** Rayons de soleil */
  burst(color, x, y, radius, rays, angle) {
    this.ctx.fillStyle = color;
    for (let i = 0; i < rays; i++) {
      const start = angle + (i * 2 * Math.PI) / rays;
      this.ctx.beginPath();
      this.ctx.moveTo(x, y);
      this.ctx.arc(x, y, radius, start, start + Math.PI / rays);
      this.ctx.fill();
    }
  }

  flower(color, x, y, radius, petals, angle) {
    this.ctx.fillStyle = color;
    this.ctx.beginPath();
    for (let i = 0; i <= 120; i++) {
      const a = (i / 120) * 2 * Math.PI;
      const r = radius * (1 + 0.2 * Math.cos(petals * a));
      this.ctx.lineTo(x + r * Math.cos(a + angle), y + r * Math.sin(a + angle));
    }
    this.ctx.fill();
  }

  /** Photo ronde avec un contour */
  photo(image, x, y, radius, ringColor) {
    if (!image || radius <= 0) return;
    this.circle(ringColor, x, y, radius * 1.08);
    this.isolated(() => {
      this.ctx.beginPath();
      this.ctx.arc(x, y, radius, 0, 2 * Math.PI);
      this.ctx.clip();
      const scale = Math.max((2 * radius) / image.width, (2 * radius) / image.height);
      const width = image.width * scale;
      const height = image.height * scale;
      this.ctx.drawImage(image, x - width / 2, y - height / 2, width, height);
    });
  }

  /** Dessine sans que les rotations, zooms ou découpes débordent sur la suite. */
  isolated(draw) {
    this.ctx.save();
    draw();
    this.ctx.restore();
  }

  /* ---------- texte ---------- */

  /** Cherche la plus grande taille qui fait tenir le texte dans la boîte. */
  fit(text, width, height, maxSize, plain = false) {
    const key = [text, width | 0, height | 0, maxSize | 0, plain].join('|');
    if (this.#fitCache.has(key)) return this.#fitCache.get(key);

    let result;
    for (let size = maxSize; size > 10; size *= 0.95) {
      this.setFont(size, plain);
      const lines = this.#wrap(text, width);
      const lineHeight = size * (plain ? 1.22 : 1.12);
      result = { size, lines, lineHeight, height: lines.length * lineHeight };
      if (result.height <= height && lines.every((line) => this.ctx.measureText(line).width <= width)) break;
    }
    if (this.#fitCache.size > 900) this.#fitCache.clear();
    this.#fitCache.set(key, result);
    return result;
  }

  /** À appeler quand les polices viennent d'arriver. */
  forgetSizes() {
    this.#fitCache.clear();
  }

  /**
   * Texte ajusté à une boîte, dont les lignes apparaissent en montant.
   * options : time + start (animation), align (left | center), valign (0 haut, 0.5 milieu, 1 bas), plain (police simple)
   */
  text(text, x, y, width, height, maxSize, color, { time = Infinity, start = 0, align = 'left', valign = 0, plain = false } = {}) {
    if (!text) return;
    const fitted = this.fit(text, width, height, maxSize, plain);
    const left = align === 'center' ? x + width / 2 : x;
    const top = y + (height - fitted.height) * valign;

    fitted.lines.forEach((line, i) => {
      const shown = easeOut(progress(time, start + i * 0.09));
      if (!shown) return;
      const lineTop = top + i * fitted.lineHeight;
      this.isolated(() => {
        this.ctx.beginPath(); // la découpe cache la ligne tant qu'elle n'est pas montée
        this.ctx.rect(-5000, lineTop - fitted.size * 0.12, 10000, fitted.lineHeight + fitted.size * 0.2);
        this.ctx.clip();
        this.setFont(fitted.size, plain);
        this.ctx.fillStyle = color;
        this.ctx.textAlign = align;
        this.ctx.textBaseline = 'alphabetic';
        this.ctx.fillText(line, left, lineTop + fitted.size * 0.92 + (1 - shown) * fitted.lineHeight * 1.3);
      });
    });
  }

  /** Une ligne de texte simple, sans ajustement ni animation. */
  line(text, x, y, size, color, { align = 'left', baseline = 'middle', plain = false } = {}) {
    this.setFont(size, plain);
    this.ctx.fillStyle = color;
    this.ctx.textAlign = align;
    this.ctx.textBaseline = baseline;
    this.ctx.fillText(text, x, y);
  }

  measure(text, size, plain = false) {
    this.setFont(size, plain);
    return this.ctx.measureText(text).width;
  }

  /** Nombre qui défile jusqu'à sa valeur. */
  counting(number, time, start, duration = 1.3) {
    return formatNumber(number * easeOut(progress(time, start, duration)));
  }

  #wrap(text, width) {
    const lines = [];
    let current = '';
    for (const word of String(text).split(/ +/)) {
      const candidate = current ? `${current} ${word}` : word;
      if (current && this.ctx.measureText(candidate).width > width) {
        lines.push(current);
        current = word;
      } else {
        current = candidate;
      }
    }
    if (current) lines.push(current);
    return lines;
  }
}
