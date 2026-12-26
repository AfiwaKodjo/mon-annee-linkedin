export const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
export const WEEKDAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];

export const yearOf = (iso) => iso.slice(0, 4);
export const monthName = (iso) => MONTHS[Number(iso.slice(5, 7)) - 1];

/** « 2026-09-05 » → « 5 septembre » (ou « 5 septembre 2026 ») */
export function longDate(iso, withYear = false) {
  const day = Number(iso.slice(8, 10));
  return `${day === 1 ? '1er' : day} ${monthName(iso)}${withYear ? ` ${yearOf(iso)}` : ''}`;
}

/** 36109 → « 36 109 » avec des espaces insécables */
export const formatNumber = (number) => Math.round(number).toLocaleString('fr-FR').replace(/\s/g, '\u00a0');
