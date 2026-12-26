import { bounce, easeOut, progress, pulse } from '../animation.js';

/** Décors partagés entre la vraie vidéo et la bande-annonce. */

/** Le soleil avec l'année au milieu. */
export function drawSun({ pen, time, colors, width, height, unit, portrait }, { year, x, y }) {
  pen.rect(colors.main, 0, 0, width, height);
  pen.burst(colors.warm, x, y, width * 1.3 * easeOut(progress(time, 0, 0.9)), 14, time * 0.25);
  pen.circle(colors.accent, x, y, unit * (portrait ? 0.27 : 0.36) * bounce(progress(time, 0.1, 0.7)) * (1 + 0.035 * pulse(time)));
  const zoom = bounce(progress(time, 0.25, 0.6));
  pen.isolated(() => {
    const box = unit * (portrait ? 0.46 : 0.62);
    pen.ctx.translate(x, y);
    pen.ctx.rotate(-0.12 + 0.04 * Math.sin(time * 2));
    pen.ctx.scale(zoom, zoom);
    pen.text(year, -box / 2, -box / 2, box, box, unit * 0.2, colors.deep, { align: 'center', valign: 0.5 });
  });
}

/** Des ondes qui s'éloignent du centre. */
export function drawWaves({ pen, time, colors, width, height, unit }, centerY) {
  const { ctx } = pen;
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
}
