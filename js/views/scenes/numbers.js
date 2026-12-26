import { easeOut, progress } from '../animation.js';
import { formatNumber } from '../../models/dates.js';

/** Les chiffres secondaires, aussi repris dans la carte finale. Les zéros sont cachés. */
export function keyNumbers(stats) {
  return [
    { value: stats.postCount, label: stats.postCountIsMinimum ? 'posts publiés, au moins' : 'posts publiés' },
    { value: stats.followers, label: 'nouveaux abonnés' },
    { value: stats.interactions, label: 'interactions' },
  ].filter((item) => item.value > 0);
}

export const numbers = {
  id: 'numbers',
  isAvailable: ({ stats }) => keyNumbers(stats).length > 1,

  draw({ pen, time, stats, colors, width, height, unit, margin, portrait }) {
    const items = keyNumbers(stats);
    const fills = [colors.main, colors.accent, colors.warm];
    const titleHeight = unit * (portrait ? 0.17 : 0.13);
    const top = margin + titleHeight + unit * 0.03;
    const padding = unit * 0.05;

    pen.rect(colors.ink, 0, 0, width, height);
    pen.text('Et aussi, en un an', margin, margin, width - 2 * margin, titleHeight, unit * 0.075, colors.light, { time, start: 0.1 });

    items.forEach(({ value, label }, i) => {
      const delay = i * 0.22;
      const grown = easeOut(progress(time, 0.35 + delay, 0.7));
      const labelStyle = { time, start: 0.8 + delay, plain: true };
      const showNumber = time > 0.6 + delay;
      const counter = pen.counting(value, time, 0.6 + delay);

      if (portrait) { // bandes horizontales
        const bandHeight = (height - top) / items.length;
        const y = top + i * bandHeight;
        pen.rect(fills[i], 0, y, width * grown, bandHeight + 1);
        if (!showNumber) return;
        const { size } = pen.fit(formatNumber(value), width * 0.36, bandHeight * 0.8, unit * 0.24);
        pen.line(counter, margin, y + bandHeight * 0.5 + size * 0.36, size, colors.ink, { baseline: 'alphabetic' });
        pen.text(label, margin + width * 0.4, y, width * 0.6 - 2 * margin, bandHeight, unit * 0.06, colors.ink, { ...labelStyle, valign: 0.5 });
      } else { // colonnes qui montent
        const columnWidth = width / items.length;
        const columnHeight = height - top;
        const x = i * columnWidth;
        pen.rect(fills[i], x, height - columnHeight * grown * (1 - 0.1 * ((i + 1) % items.length)), columnWidth + 1, columnHeight);
        if (!showNumber) return;
        const { size } = pen.fit(formatNumber(value), columnWidth - 2 * padding, columnHeight * 0.4, unit * 0.3);
        pen.line(counter, x + padding, height - columnHeight * 0.34, size, colors.ink, { baseline: 'alphabetic' });
        pen.text(label, x + padding, height - columnHeight * 0.29, columnWidth - 2 * padding, columnHeight * 0.25, unit * 0.055, colors.ink, labelStyle);
      }
    });
  },
};
