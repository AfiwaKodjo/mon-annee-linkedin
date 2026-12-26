import { bounce, easeOut, progress, pulse } from '../animation.js';
import { longDate, yearOf } from '../../models/dates.js';

export const intro = {
  id: 'intro',
  isAvailable: () => true,

  draw({ pen, time, content, stats, colors, photo, width, height, unit, margin, portrait }) {
    const year = yearOf(stats.to);
    const sun = portrait ? { x: width * 0.5, y: height * 0.3 } : { x: width * 0.72, y: height * 0.5 };

    // Le soleil avec l'année (ou la photo)
    pen.rect(colors.main, 0, 0, width, height);
    pen.burst(colors.warm, sun.x, sun.y, width * 1.3 * easeOut(progress(time, 0, 0.9)), 14, time * 0.25);
    pen.circle(colors.accent, sun.x, sun.y, unit * (portrait ? 0.27 : 0.36) * bounce(progress(time, 0.1, 0.7)) * (1 + 0.035 * pulse(time)));

    const zoom = bounce(progress(time, 0.25, 0.6));
    if (photo) {
      pen.photo(photo, sun.x, sun.y, unit * (portrait ? 0.23 : 0.31) * zoom, colors.ink);
    } else {
      pen.isolated(() => {
        const box = unit * (portrait ? 0.46 : 0.62);
        pen.ctx.translate(sun.x, sun.y);
        pen.ctx.rotate(-0.12 + 0.04 * Math.sin(time * 2));
        pen.ctx.scale(zoom, zoom);
        pen.text(year, -box / 2, -box / 2, box, box, unit * 0.2, colors.deep, { align: 'center', valign: 0.5 });
      });
    }

    // Le panneau du titre
    const panel = portrait
      ? { x: 0, y: height * 0.57, width, height: height * 0.43 }
      : { x: -10, y: 0, width: width * 0.5, height };
    pen.rect(colors.ink, panel.x, panel.y, panel.width * easeOut(progress(time, 0, 0.6)), panel.height);

    const textWidth = portrait ? width - 2 * margin : width * 0.45;
    const title = photo ? `Mon année LinkedIn ${year}` : 'Mon année LinkedIn';
    pen.text(title, margin, portrait ? height * 0.6 : height * 0.14, portrait ? textWidth : textWidth - margin * 0.6, height * (portrait ? 0.27 : 0.6),
      unit * 0.15, colors.light, { time, start: 0.45, valign: portrait ? 0 : 0.5 });
    pen.text(content.firstName, margin, height - margin - unit * 0.125, textWidth, unit * 0.075, unit * 0.055, colors.accent, { time, start: 0.8, plain: true });
    pen.text(`Du ${longDate(stats.from, true)} au ${longDate(stats.to, true)}`, margin, height - margin - unit * 0.045,
      portrait ? textWidth : width * 0.42, unit * 0.05, unit * 0.03, colors.light, { time, start: 0.95, plain: true });
  },
};
