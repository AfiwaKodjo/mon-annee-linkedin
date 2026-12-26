import { bounce, easeOut, progress } from '../animation.js';
import { formatNumber } from '../../models/dates.js';

export const places = {
  id: 'places',
  isAvailable: ({ stats }) => stats.places.length > 1,

  draw({ pen, time, stats, colors, width, height, unit, margin, portrait }) {
    const { ctx } = pen;
    const titleHeight = unit * (portrait ? 0.2 : 0.13);
    const styles = [
      { fill: colors.deep, text: colors.light },
      { fill: colors.ink, text: colors.accent },
      { fill: colors.main, text: colors.ink },
      { fill: colors.accent, text: colors.ink },
    ];

    pen.rect(colors.warm, 0, 0, width, height);
    pen.burst(colors.accent, width / 2, height * 1.15, width * 1.2 * easeOut(progress(time, 0, 0.9)), 18, time * 0.06);
    pen.rect(colors.warm, 0, 0, width, margin + titleHeight + unit * 0.02);
    pen.text('Mes abonnés sont surtout à', margin, margin, width - 2 * margin, titleHeight, unit * 0.085, colors.ink, { time, start: 0.1 });

    // Un rond par ville : plus il y a d'abonnés, plus il est grand
    const gap = unit * 0.03;
    const top = margin + titleHeight + unit * 0.03;
    const available = height - margin - top;
    const bubbles = stats.places.map((place, i) => ({
      ...place,
      ...styles[i],
      start: 0.35 + i * 0.25,
      wobble: i * 1.7,
      ratio: Math.max(0.4, Math.sqrt(place.percent / stats.places[0].percent)),
    }));
    const rows = portrait ? [bubbles.slice(0, 2), bubbles.slice(2)].filter((row) => row.length) : [bubbles];
    const tallest = (row) => Math.max(...row.map((bubble) => bubble.ratio));
    const ratioSum = (row) => row.reduce((total, bubble) => total + bubble.ratio, 0);
    const stacked = rows.reduce((total, row) => total + tallest(row), 0);
    const maxRadius = Math.min(
      unit * 0.33,
      ...rows.map((row) => (width - 2 * margin - gap * (row.length - 1)) / 2 / ratioSum(row)),
      (available - gap * (rows.length - 1)) / 2 / stacked,
    );

    let y = top + (available - 2 * maxRadius * stacked - gap * (rows.length - 1)) / 2;
    for (const row of rows) {
      const rowRadius = tallest(row) * maxRadius;
      let x = (width - 2 * maxRadius * ratioSum(row) - gap * (row.length - 1)) / 2;
      for (const bubble of row) {
        const r = bubble.ratio * maxRadius;
        const shown = progress(time, bubble.start, 0.6);
        if (shown > 0) {
          pen.isolated(() => {
            ctx.translate(x + r, y + rowRadius + unit * 0.012 * Math.sin(time * 2.2 + bubble.wobble));
            ctx.scale(bounce(shown), bounce(shown));
            pen.circle(bubble.fill, 0, 0, r);
            pen.text(`${formatNumber(bubble.percent)}\u00a0%`, -r * 0.72, -r * 0.62, r * 1.44, r * 0.7, r * 0.52, bubble.text, { align: 'center', valign: 0.6 });
            pen.text(bubble.name, -r * 0.8, r * 0.12, r * 1.6, r * 0.42, r * 0.3, bubble.text, { align: 'center', plain: true });
          });
        }
        x += 2 * r + gap;
      }
      y += 2 * rowRadius + gap;
    }
  },
};
