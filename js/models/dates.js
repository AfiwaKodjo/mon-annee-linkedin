export const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
export const WEEKDAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];

export const yearOf = (iso) => iso.slice(0, 4);
export const weekdayName = (iso) => WEEKDAYS[new Date(`${iso}T12:00`).getDay()];
export const monthName = (iso) => MONTHS[Number(iso.slice(5, 7)) - 1];

/** « 2026-09-05 » → « 5 septembre » (ou « 5 septembre 2026 ») */
export function longDate(iso, withYear = false) {
  const day = Number(iso.slice(8, 10));
  return `${day === 1 ? '1er' : day} ${monthName(iso)}${withYear ? ` ${yearOf(iso)}` : ''}`;
}

/** 12345 → « 12 345 » avec des espaces insécables */
export const formatNumber = (number) => Math.round(number).toLocaleString('fr-FR').replace(/\s/g, '\u00a0');

/**
 * L'année racontée : celle du milieu de la période.
 * Un export du 5 janvier 2027 parle donc bien de 2026.
 */
export function wrappedYear(from, to) {
  const middle = (Date.parse(from) + Date.parse(to)) / 2;
  return String(new Date(middle).getUTCFullYear());
}

/** L'année que raconterait un export fait aujourd'hui. */
export function currentWrappedYear(today = new Date()) {
  const oneYearAgo = new Date(today.getTime() - 364 * 86400000);
  return wrappedYear(oneYearAgo.toISOString(), today.toISOString());
}
