import { bounce, progress } from '../animation.js';
import { formatNumber } from '../../models/dates.js';

export const impressions = {
  id: 'impressions',
  isAvailable: ({ stats }) => stats.impressions > 0,

  draw({ pen, time, stats, colors, width, height, unit, margin, portrait }) {
    const { ctx } = pen;
    const centerY = height * (portrait ? 0.46 : 0.48);
    const innerWidth = width - 2 * margin;
    const cardHeight = unit * 0.4;
    const tilt = -0.025;

    // Les ondes qui s'éloignent
    pen.rect(colors.accent, 0, 0, width, height);
    for (let i = 4; i >= 0; i--) {
      const age = (time * 0.28 + i / 5) % 1;
      ctx.globalAlpha = 1 - age;
      ctx.lineWidth = unit * 0.035;
      ctx.strokeStyle = i % 2 ? colors.warm : colors.main;
      ctx.beginPath();
      ctx.arc(width / 2, centerY, unit * (0.25 + age * 0.95), 0, 2 * Math.PI);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    pen.text('Mes posts ont été affichés', margin, margin, innerWidth, unit * 0.2, unit * 0.085, colors.ink, { time, start: 0.15, align: 'center' });

    // Le grand nombre
    pen.isolated(() => {
      ctx.translate(width / 2, centerY);
      ctx.rotate(tilt);
      const cardWidth = innerWidth * bounce(progress(time, 0.1, 0.7));
      pen.rect(colors.deep, -cardWidth / 2, -cardHeight / 2, cardWidth, cardHeight, unit * 0.06);
      if (time > 0.35) {
        const { size } = pen.fit(formatNumber(stats.impressions), width - 4 * margin, cardHeight, unit * 0.34);
        pen.line(pen.counting(stats.impressions, time, 0.35), 0, size * 0.36, size, colors.light, { align: 'center', baseline: 'alphabetic' });
      }
    });

    const below = centerY + cardHeight * 0.6;
    pen.text('fois en un an', margin, below, innerWidth, unit * 0.09, unit * 0.075, colors.ink, { time, start: 0.7, align: 'center' });
    if (stats.reach) {
      pen.text(`${formatNumber(stats.reach)} personnes touchées`, margin, below + unit * 0.11, innerWidth, unit * 0.09, unit * 0.05, colors.ink,
        { time, start: 1.2, align: 'center', plain: true });
    }
  },
};
