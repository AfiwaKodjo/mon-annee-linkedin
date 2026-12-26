import { bounce, progress, pulse } from '../animation.js';

export const hashtag = {
  id: 'hashtag',
  isAvailable: ({ stats }) => Boolean(stats.hashtag),

  draw({ pen, time, stats, colors, width, height, unit, portrait }) {
    const { ctx } = pen;
    const name = `#${stats.hashtag.name}`;

    // Le hashtag défile en fond, une ligne sur deux dans l'autre sens
    pen.rect(colors.warm, 0, 0, width, height);
    const rows = portrait ? 9 : 6;
    const rowHeight = height / rows;
    const size = rowHeight * 0.72;
    const pattern = `${name}   `;
    const patternWidth = Math.max(60, pen.measure(pattern, size));
    for (let i = 0; i < rows; i++) {
      const direction = i % 2 ? 1 : -1;
      const speed = unit * 0.22 * (1 + (i % 3) * 0.3);
      const shift = time * speed * direction + i * patternWidth * 0.37;
      const offset = ((shift % patternWidth) + patternWidth) % patternWidth;
      for (let x = offset - patternWidth; x < width; x += patternWidth) {
        pen.line(pattern, x, rowHeight * (i + 0.54), size, i % 2 ? colors.accent : colors.main);
      }
    }

    // La carte
    const zoom = bounce(progress(time, 0.35, 0.6));
    const cardWidth = width * (portrait ? 0.86 : 0.7);
    const cardHeight = height * (portrait ? 0.46 : 0.62);
    const padding = unit * 0.07;
    const x = -cardWidth / 2 + padding;
    const y = -cardHeight / 2 + padding;
    const innerWidth = cardWidth - 2 * padding;
    pen.isolated(() => {
      ctx.translate(width / 2, height / 2);
      ctx.rotate(-0.035 + (1 - zoom) * 0.3);
      ctx.scale(zoom * (1 + 0.012 * pulse(time)), zoom * (1 + 0.012 * pulse(time)));
      pen.rect(colors.ink, -cardWidth / 2, -cardHeight / 2, cardWidth, cardHeight, unit * 0.05);
      pen.text('Mon sujet en boucle', x, y, innerWidth, unit * 0.12, unit * 0.048, colors.accent, { plain: true });
      pen.text(name, x, y + unit * 0.1, innerWidth, cardHeight - 2 * padding - unit * 0.2, unit * 0.17, colors.light, { valign: 0.5 });
      pen.text(`dans au moins ${stats.hashtag.count} de mes posts`, x, cardHeight / 2 - padding - unit * 0.07, innerWidth, unit * 0.08, unit * 0.05, colors.light, { plain: true });
    });
  },
};
