/**
 * La bande-annonce de l'accueil : les mêmes décors que la vraie vidéo, mais sans aucun chiffre.
 * Elle tourne tant que la personne n'a pas déposé son fichier.
 */
import { bounce, easeOut, progress, pulse } from '../animation.js';
import { currentWrappedYear } from '../../models/dates.js';
import { drawSun, drawWaves } from './backgrounds.js';

const always = () => true;

const opening = {
  id: 'teaser-opening',
  isAvailable: always,
  draw(frame) {
    const { pen, time, colors, width, height, unit, margin, portrait } = frame;
    drawSun(frame, { year: currentWrappedYear(), x: width / 2, y: height * (portrait ? 0.6 : 0.58) });
    pen.rect(colors.ink, 0, 0, width, height * (portrait ? 0.26 : 0.2) * easeOut(progress(time, 0, 0.6)));
    pen.text('Et si on racontait ton année ?', margin, 0, width - 2 * margin, height * (portrait ? 0.26 : 0.2), unit * 0.085, colors.light,
      { time, start: 0.3, align: 'center', valign: 0.5 });
  },
};

const mysteryImpressions = {
  id: 'teaser-impressions',
  isAvailable: always,
  draw(frame) {
    const { pen, time, colors, width, height, unit, margin, portrait } = frame;
    const centerY = height * (portrait ? 0.46 : 0.48);
    const innerWidth = width - 2 * margin;
    const cardHeight = unit * 0.4;
    drawWaves(frame, centerY);
    pen.text('Tes posts ont été affichés', margin, margin, innerWidth, unit * 0.2, unit * 0.085, colors.ink, { time, start: 0.15, align: 'center' });
    pen.isolated(() => {
      pen.ctx.translate(width / 2, centerY);
      pen.ctx.rotate(-0.025);
      const cardWidth = innerWidth * bounce(progress(time, 0.1, 0.7));
      pen.rect(colors.deep, -cardWidth / 2, -cardHeight / 2, cardWidth, cardHeight, unit * 0.06);
      drawMarks(pen, time, 0.45, { count: 5, x: 0, step: unit * (portrait ? 0.145 : 0.21), size: unit * (portrait ? 0.2 : 0.29) }, colors.light);
    });
    pen.text('fois en un an. Une idée ?', margin, centerY + cardHeight * 0.6, innerWidth, unit * 0.1, unit * 0.075, colors.ink, { time, start: 1.1, align: 'center' });
  },
};

const mysteryTop = {
  id: 'teaser-top',
  isAvailable: always,
  draw({ pen, time, colors, width, height, unit, margin, portrait }) {
    const titleHeight = unit * (portrait ? 0.2 : 0.15);
    pen.rect(colors.deep, 0, 0, width, height);
    pen.flower(colors.main, width * 0.95, height * 0.06, unit * 0.36 * bounce(progress(time, 0, 0.7)), 9, time * 0.4);
    pen.text('Quel post a tout cassé ?', margin, margin, width * (portrait ? 0.68 : 0.76), titleHeight, unit * 0.078, colors.light, { time, start: 0.15 });

    const barColors = [colors.accent, colors.main, colors.warm, colors.light, colors.accent];
    const top = margin + titleHeight + unit * 0.035;
    const rowHeight = (height - margin - top) / 5;
    const h = rowHeight * 0.86;
    barColors.forEach((color, i) => {
      const shown = easeOut(progress(time, 0.45 + (4 - i) * 0.17, 0.6));
      const x = margin - (1 - shown) * width;
      const y = top + i * rowHeight;
      const barWidth = (width - 2 * margin) * (1 - i * (portrait ? 0.03 : 0.095));
      pen.rect(color, x, y, barWidth, h, h * 0.2);
      pen.line(i + 1, x + h * 0.3, y + h * 0.54, h * 0.58, colors.ink);
      pen.isolated(() => {
        pen.ctx.globalAlpha = 0.2 + 0.08 * Math.sin(time * 3 + i);
        pen.rect(colors.ink, x + h * 1.1, y + h * 0.33, barWidth * (0.5 - i * 0.04), h * 0.36, h * 0.18);
      });
      pen.line('???', x + barWidth - h * 0.3, y + h * 0.54, h * 0.4, colors.ink, { align: 'right' });
    });
  },
};

const mysteryMonth = {
  id: 'teaser-month',
  isAvailable: always,
  draw({ pen, time, colors, width, height, unit, margin, portrait }) {
    pen.rect(colors.main, 0, 0, width, height);
    pen.text('Et ton plus gros mois ?', margin, margin, width - 2 * margin, unit * (portrait ? 0.22 : 0.12), unit * 0.09, colors.ink, { time, start: 0.1 });
    const step = (width - 2 * margin) / 12;
    const bottom = height - margin - unit * 0.08;
    const highest = bottom - margin - unit * (portrait ? 0.3 : 0.2);
    for (let i = 0; i < 12; i++) {
      // les barres montent et descendent sans jamais s'arrêter : rien n'est révélé
      const wave = 0.55 + 0.35 * Math.sin(time * 2.4 + i * 1.9);
      const barHeight = highest * wave * easeOut(progress(time, 0.3 + i * 0.05, 0.6));
      const x = margin + i * step;
      pen.rect(i % 4 === 1 ? colors.accent : colors.deep, x + step * 0.09, bottom - barHeight, step * 0.82, barHeight, step * 0.14);
      pen.line('?', x + step / 2, bottom + unit * 0.045, Math.min(step * 0.6, unit * 0.05), colors.ink, { align: 'center' });
    }
  },
};

const promise = {
  id: 'teaser-promise',
  isAvailable: always,
  draw({ pen, time, colors, width, height, unit, portrait }) {
    const diagonal = Math.hypot(width, height) / 2;
    pen.rect(colors.main, 0, 0, width, height);
    [colors.deep, colors.warm, colors.accent].forEach((color, i) => {
      const radius = diagonal * (1.02 - i * 0.2) * bounce(progress(time, i * 0.12, 0.8)) * (1 + 0.02 * pulse(time + i * 0.1));
      pen.flower(color, width / 2, height / 2, radius, 8 + i * 2, (i % 2 ? -1 : 1) * time * 0.22);
    });
    const boxWidth = width * (portrait ? 0.7 : 0.52);
    const x = (width - boxWidth) / 2;
    pen.text('35 secondes', x, height * 0.3, boxWidth, height * 0.2, unit * 0.15, colors.ink, { time, start: 0.35, align: 'center', valign: 0.5 });
    pen.text('de vidéo avec tes vrais chiffres, prête à partager', x, height * 0.52, boxWidth, height * 0.2, unit * 0.06, colors.ink, { time, start: 0.7, align: 'center', plain: true });
  },
};

/** Des « ? » qui rebondissent l'un après l'autre. */
function drawMarks(pen, time, start, { count, x, step, size }, color) {
  for (let i = 0; i < count; i++) {
    const shown = progress(time, start + i * 0.1, 0.4);
    if (!shown) continue;
    const hop = Math.max(0, Math.sin(time * 5 - i * 0.7)) * size * 0.08;
    pen.line('?', x + (i - (count - 1) / 2) * step, size * 0.36 - hop, size * bounce(shown), color, { align: 'center', baseline: 'alphabetic' });
  }
}

export const TEASER_SCENES = [opening, mysteryImpressions, mysteryTop, mysteryMonth, promise];
