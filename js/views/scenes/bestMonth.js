import { bounce, progress, pulse } from '../animation.js';
import { formatNumber, longDate, monthName } from '../../models/dates.js';

const capitalize = (word) => word[0].toUpperCase() + word.slice(1);

export const bestMonth = {
  id: 'bestMonth',
  isAvailable: ({ stats }) => stats.months.length > 2 && stats.impressions > 0,

  draw({ pen, time, stats, colors, width, height, unit, margin, portrait }) {
    const { months, bestDay } = stats;
    const best = months.reduce((a, b) => (b.impressions > a.impressions ? b : a));
    const share = Math.round((best.impressions / stats.impressions) * 100);
    const innerWidth = width - 2 * margin;

    pen.rect(colors.main, 0, 0, width, height);
    pen.text(`${capitalize(monthName(best.month))}, mon plus gros mois`, margin, margin, innerWidth, unit * (portrait ? 0.2 : 0.11), unit * 0.09, colors.ink, { time, start: 0.1 });
    pen.text(`${formatNumber(best.impressions)} impressions, soit ${share}\u00a0% de mon année`, margin, margin + unit * (portrait ? 0.21 : 0.12), innerWidth, unit * 0.07, unit * 0.046, colors.ink,
      { time, start: 0.45, plain: true });

    // Une barre par mois
    const top = margin + unit * (portrait ? 0.3 : 0.25);
    const bottom = height - margin - unit * 0.17;
    const step = innerWidth / months.length;
    months.forEach((month, i) => {
      const shown = progress(time, 0.35 + i * 0.07, 0.6);
      if (!shown) return;
      const isBest = month === best;
      const x = margin + i * step;
      const barHeight = Math.max(unit * 0.012, (bottom - top) * 0.97 * (month.impressions / best.impressions) * bounce(shown));
      pen.rect(isBest ? colors.accent : colors.deep, x + step * 0.09, bottom - barHeight * (isBest ? 1 + 0.012 * pulse(time) : 1), step * 0.82, barHeight, step * 0.14);
      pen.line(capitalize(monthName(month.month))[0], x + step / 2, bottom + unit * 0.05, Math.min(step * 0.4, unit * 0.034), colors.ink, { align: 'center', baseline: 'alphabetic', plain: true });
    });

    pen.text(`Record : ${formatNumber(bestDay.impressions)} en un jour, le ${longDate(bestDay.date)}`, margin, height - margin - unit * 0.055, innerWidth, unit * 0.07, unit * 0.046, colors.ink,
      { time, start: 1.4, plain: true });
  },
};
