import { bounce, easeOut, progress } from '../animation.js';
import { formatNumber, yearOf } from '../../models/dates.js';
import { keyNumbers } from './numbers.js';

/** La carte finale : l'objectif d'un côté, le résumé de l'autre. C'est aussi l'image exportée. */
export const recap = {
  id: 'recap',
  isAvailable: () => true,

  draw(frame) {
    const { pen, colors, width, height } = frame;
    pen.rect(colors.deep, 0, 0, width, height);
    drawGoal(frame);
    drawSummary(frame);
  },
};

function drawGoal({ pen, time, content, stats, colors, photo, width, height, unit, margin: sceneMargin, portrait }) {
  const { ctx } = pen;
  const margin = sceneMargin * 0.8;
  const area = portrait
    ? { x: 0, width, height: height * 0.5 }
    : { x: width * 0.46, width: width * 0.54, height };
  const shown = easeOut(progress(time, 0, 0.6));

  pen.rect(colors.accent, portrait ? 0 : width - area.width * shown, portrait ? -(1 - shown) * area.height : 0, area.width, area.height);
  pen.isolated(() => {
    ctx.beginPath();
    ctx.rect(area.x, 0, area.width, area.height);
    ctx.clip();
    pen.flower(colors.main, width - unit * 0.02, unit * (portrait ? 0.08 : 0.1), unit * (photo ? 0.3 : 0.24) * bounce(progress(time, 0.2, 0.7)), 9, time * 0.3);
  });
  pen.photo(photo, width - unit * 0.17, unit * 0.17, unit * 0.13 * bounce(progress(time, 0.35, 0.6)), colors.ink);

  // Sans objectif renseigné, on termine par un merci
  const goal = content.goal
    ? { intro: content.goalIntro, title: content.goal, detail: content.goalDetail }
    : { intro: 'Merci à vous', title: `On continue en ${Number(yearOf(stats.to)) + 1}`, detail: '' };
  const x = area.x + margin;
  const textWidth = area.width - 2 * margin;
  pen.text(goal.intro, x, portrait ? margin : height * 0.2, textWidth - unit * 0.26, unit * 0.07, unit * 0.05, colors.ink, { time, start: 0.3, plain: true });
  pen.text(goal.title, x, height * (portrait ? 0.15 : 0.3), textWidth, height * (portrait ? 0.17 : 0.34), unit * 0.14, colors.ink, { time, start: 0.4, valign: 0.5 });
  pen.text(goal.detail, x, height * (portrait ? 0.33 : 0.67), textWidth, unit * 0.075, unit * 0.052, colors.ink, { time, start: 0.6, plain: true });

  if (content.link && time > 0.8) {
    const h = unit * 0.085;
    const y = area.height - margin - h;
    const { size, lines } = pen.fit(content.link, textWidth - h, h * 0.7, unit * 0.04, true);
    const pillWidth = Math.min(textWidth, pen.measure(lines[0], size, true) + h);
    pen.isolated(() => {
      ctx.beginPath();
      ctx.rect(x, y, textWidth * easeOut(progress(time, 0.8)), h);
      ctx.clip();
      pen.rect(colors.ink, x, y, pillWidth, h, h / 2);
      pen.line(lines[0], x + h / 2, y + h * 0.54, size, colors.light, { plain: true });
    });
  }
}

function drawSummary({ pen, time, content, stats, colors, width, height, unit, margin: sceneMargin, portrait }) {
  const margin = sceneMargin * 0.8;
  const gap = unit * 0.025;
  const titleHeight = unit * 0.13;
  const box = portrait
    ? { x: margin, y: height * 0.5 + margin, width: width - 2 * margin, height: height * 0.5 - 2 * margin }
    : { x: margin, y: margin, width: width * 0.46 - 2 * margin, height: height - 2 * margin };

  pen.text([content.firstName, yearOf(stats.to)].filter(Boolean).join(' '), box.x, box.y, box.width, unit * 0.1, unit * 0.08, colors.light, { time, start: 0.3 });

  const ranking = content.topLabels.map((label, i) => ({ value: String(i + 1), label }));
  const figures = [{ value: stats.impressions, label: 'impressions' }, ...keyNumbers(stats).slice(0, 2)]
    .map(({ value, label }) => ({ value: formatNumber(value), label }));
  const cards = [{ rows: ranking, fill: colors.main }, { rows: figures, fill: colors.warm }].filter((card) => card.rows.length);

  const split = cards.length === 2;
  const freeHeight = box.height - titleHeight;
  const cardWidth = portrait && split ? (box.width - gap) / 2 : box.width;
  const cardHeight = !portrait && split ? (freeHeight - gap) / 2 : freeHeight;

  cards.forEach(({ rows, fill }, i) => {
    const shown = progress(time, 0.5 + i * 0.2, 0.6);
    if (shown <= 0) return;
    const x = box.x + (portrait ? i * (cardWidth + gap) : 0);
    const y = box.y + titleHeight + (portrait ? 0 : i * (cardHeight + gap)) + (1 - bounce(shown)) * unit * 0.5;
    pen.rect(fill, x, y, cardWidth, cardHeight, unit * 0.03);
    drawRows(pen, rows, { x, y, width: cardWidth, height: cardHeight, padding: unit * 0.028 }, unit, colors.ink);
  });
}

function drawRows(pen, rows, card, unit, color) {
  const rowHeight = (card.height - 2 * card.padding) / Math.max(rows.length, 3);
  const valueSize = Math.min(rowHeight * 0.62, unit * 0.05);
  const widest = Math.max(...rows.map((row) => pen.measure(row.value, valueSize)), valueSize * 0.9);
  const valueWidth = Math.min(widest, card.width * 0.4);
  const labelX = card.x + card.padding + valueWidth + valueSize * 0.5;
  const labelWidth = card.width - 2 * card.padding - valueWidth - valueSize * 0.5;

  rows.forEach(({ value, label }, i) => {
    const y = card.y + card.padding + i * rowHeight;
    pen.text(value, card.x + card.padding, y, valueWidth + 2, rowHeight, valueSize, color, { valign: 0.5 });
    pen.text(label, labelX, y, labelWidth, rowHeight * 0.94, Math.min(rowHeight * 0.6, unit * 0.04), color, { plain: true, valign: 0.5 });
  });
}
