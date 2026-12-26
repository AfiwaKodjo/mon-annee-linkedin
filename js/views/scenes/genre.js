import { bounce, progress, pulse } from '../animation.js';

export const genre = {
  id: 'genre',
  isAvailable: ({ stats }) => Boolean(stats.genre),

  draw({ pen, time, stats, colors, width, height, unit, portrait }) {
    const { name, reason, tags } = stats.genre;
    const diagonal = Math.hypot(width, height) / 2;

    pen.rect(colors.main, 0, 0, width, height);
    [colors.deep, colors.warm, colors.accent].forEach((color, i) => {
      const radius = diagonal * (1.02 - i * 0.2) * bounce(progress(time, i * 0.12, 0.8)) * (1 + 0.02 * pulse(time + i * 0.1));
      pen.flower(color, width / 2, height / 2, radius, 8 + i * 2, (i % 2 ? -1 : 1) * time * 0.22);
    });

    const boxWidth = width * (portrait ? 0.72 : 0.54);
    const x = (width - boxWidth) / 2;
    pen.text('Mon genre de l’année', x, height * (portrait ? 0.29 : 0.17), boxWidth, unit * 0.08, unit * 0.05, colors.ink, { time, start: 0.3, align: 'center', plain: true });
    pen.text(name, x, height * (portrait ? 0.34 : 0.25), boxWidth, height * (portrait ? 0.18 : 0.29), unit * 0.13, colors.ink, { time, start: 0.45, align: 'center', valign: 0.5 });
    pen.text(reason, x, height * (portrait ? 0.53 : 0.55), boxWidth, unit * 0.13, unit * 0.045, colors.ink, { time, start: 0.8, align: 'center', valign: 0.5, plain: true });
    drawTags(pen, tags, time, { centerX: width / 2, y: height * (portrait ? 0.68 : 0.74), maxWidth: boxWidth, size: unit * 0.042 }, colors);
  },
};

function drawTags(pen, tags, time, { centerX, y, maxWidth, size }, colors) {
  const gap = size * 0.4;
  const rows = [[]];
  let used = 0;
  for (const tag of tags) {
    const width = pen.measure(tag, size, true) + size * 1.6;
    if (used && used + width > maxWidth) {
      rows.push([]);
      used = 0;
    }
    rows.at(-1).push({ tag, width });
    used += width + gap;
  }

  let order = 0;
  rows.forEach((row, rowIndex) => {
    const rowWidth = row.reduce((total, item) => total + item.width + gap, -gap);
    let x = centerX - rowWidth / 2;
    for (const { tag, width } of row) {
      const zoom = bounce(progress(time, 0.95 + order++ * 0.12, 0.45));
      if (zoom > 0) {
        pen.isolated(() => {
          pen.ctx.translate(x + width / 2, y + rowIndex * size * 2.3);
          pen.ctx.scale(zoom, zoom);
          pen.rect(colors.ink, -width / 2, -size * 0.95, width, size * 1.9, size);
          pen.line(tag, 0, size * 0.05, size, colors.light, { align: 'center', plain: true });
        });
      }
      x += width + gap;
    }
  });
}
