/** Durées en secondes. Une scène dure 8 temps de musique (128 BPM). */
export const SCENE_SECONDS = 3.75;
export const LAST_SCENE_EXTRA = SCENE_SECONDS / 2; // la carte finale reste plus longtemps
export const BEAT = SCENE_SECONDS / 8;

export const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));

/** Avancement de 0 à 1 d'une animation qui commence à `start`. */
export const progress = (time, start, duration = 0.55) => clamp((time - start) / duration);

/** Départ rapide, arrivée douce. */
export const easeOut = (value) => 1 - (1 - clamp(value)) ** 4;

/** Dépasse un peu la cible puis revient : effet rebond. */
export function bounce(value) {
  const v = clamp(value) - 1;
  return 1 + 2.2 * v ** 3 + 1.2 * v ** 2;
}

/** Petit battement calé sur la musique. */
export const pulse = (time) => Math.exp(-((time % (BEAT * 2)) / BEAT) * 3.2);
