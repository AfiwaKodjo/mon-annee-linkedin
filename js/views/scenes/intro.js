import { easeOut, progress } from '../animation.js';
import { longDate } from '../../models/dates.js';
import { drawSun } from './backgrounds.js';

export const intro = {
  id: 'intro',
  isAvailable: () => true,

  draw(frame) {
    const { pen, time, content, stats, colors, width, height, unit, margin, portrait } = frame;
    const sun = portrait ? { x: width * 0.5, y: height * 0.3 } : { x: width * 0.72, y: height * 0.5 };

    drawSun(frame, { year: stats.year, ...sun });

    // Le panneau du titre
    const panel = portrait
      ? { x: 0, y: height * 0.57, width, height: height * 0.43 }
      : { x: -10, y: 0, width: width * 0.5, height };
    pen.rect(colors.ink, panel.x, panel.y, panel.width * easeOut(progress(time, 0, 0.6)), panel.height);

    const textWidth = portrait ? width - 2 * margin : width * 0.45;
    pen.text('Mon année LinkedIn', margin, portrait ? height * 0.6 : height * 0.14, portrait ? textWidth : textWidth - margin * 0.6, height * (portrait ? 0.27 : 0.6),
      unit * 0.15, colors.light, { time, start: 0.45, valign: portrait ? 0 : 0.5 });
    pen.text(content.firstName, margin, height - margin - unit * 0.125, textWidth, unit * 0.075, unit * 0.055, colors.accent, { time, start: 0.8, plain: true });
    pen.text(`Du ${longDate(stats.from, true)} au ${longDate(stats.to, true)}`, margin, height - margin - unit * 0.045,
      portrait ? textWidth : width * 0.42, unit * 0.05, unit * 0.03, colors.light, { time, start: 0.95, plain: true });
  },
};
