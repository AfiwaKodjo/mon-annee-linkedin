import { bounce, easeOut, progress, pulse } from '../animation.js';
import { longDate, yearOf } from '../../models/dates.js';

export const topPosts = {
  id: 'topPosts',
  isAvailable: ({ stats }) => stats.top.length > 1,

  draw({ pen, time, content, stats, colors, width, height, unit, margin, portrait }) {
    const titleHeight = unit * (portrait ? 0.2 : 0.15);
    pen.rect(colors.deep, 0, 0, width, height);
    pen.flower(colors.main, width * (portrait ? 0.98 : 0.93), height * 0.06, unit * 0.36 * bounce(progress(time, 0, 0.7)), 9, time * 0.4);
    pen.text('Mon top 5 des posts', margin, margin, width * (portrait ? 0.68 : 0.72), titleHeight, unit * 0.078, colors.light, { time, start: 0.15 });

    const barColors = [colors.accent, colors.main, colors.warm, colors.light, colors.accent];
    const top = margin + titleHeight + unit * 0.035;
    const rowHeight = (height - margin - top) / Math.max(stats.top.length, 3);
    const h = rowHeight * 0.86;

    stats.top.forEach((post, i) => {
      const delay = (stats.top.length - 1 - i) * 0.17; // le n° 1 arrive en dernier
      const shown = easeOut(progress(time, 0.45 + delay, 0.6));
      if (!shown) return;

      const x = margin - (1 - shown) * width;
      const y = top + i * rowHeight;
      const barWidth = (width - 2 * margin) * (1 - i * (portrait ? 0.03 : 0.095));
      const labelX = x + h * (portrait ? 0.9 : 1.2);
      const labelWidth = barWidth - h * (portrait ? 0.95 : 1.25) - (portrait ? width * 0.2 : h * 1.75) - h * 0.35;
      const otherYear = yearOf(post.date) !== yearOf(stats.to);

      pen.rect(barColors[i], x, y, barWidth + (i ? 0 : unit * 0.02 * pulse(time)), h, h * 0.2);
      pen.line(i + 1, x + h * 0.3, y + h * 0.54, h * 0.58, colors.ink);
      pen.text(content.topLabels[i], labelX, y + h * 0.1, labelWidth, h * (portrait ? 0.54 : 0.48), h * (portrait ? 0.27 : 0.36), colors.ink, { valign: 0.5, plain: portrait });
      pen.text(longDate(post.date, otherYear), labelX, y + h * (portrait ? 0.68 : 0.62), labelWidth, h * 0.28, h * (portrait ? 0.15 : 0.2), colors.ink, { plain: true });
      pen.line(pen.counting(post.impressions, time, 0.6 + delay, 0.9), x + barWidth - h * 0.3, y + h * 0.54, portrait ? width * 0.044 : h * 0.36, colors.ink, { align: 'right' });
    });
  },
};
