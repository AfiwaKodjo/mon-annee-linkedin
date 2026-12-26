/**
 * Transforme les feuilles du fichier LinkedIn en statistiques prêtes à afficher.
 *
 * Chaque feuille est reconnue à sa FORME (des dates, des liens, des %...) et pas
 * à son nom : le nom change selon la langue du compte LinkedIn.
 *
 * Aucun accès à la page ici : ce fichier se teste tout seul (voir tests/).
 */
import { WEEKDAYS, wrappedYear } from './dates.js';
import { ImportError } from './ImportError.js';
import { chooseGenre } from './genre.js';

const MIN_DAYS = 300; // en dessous, on ne peut pas parler d'une « année »
const MAX_LISTED_POSTS = 50; // LinkedIn ne liste pas plus de 50 posts

export function analyseStats(sheets, fileName = '') {
  const daily = readDaily(sheets);
  const from = daily[0].date;
  const to = daily.at(-1).date;
  const impressions = sum(daily, 'impressions');
  if (daily.length < MIN_DAYS) throw new ImportError('too-short', { days: daily.length });
  if (!impressions) throw new ImportError('no-activity');

  const listed = readPosts(sheets, daily.toIso);
  const published = listed.all.filter((post) => post.date >= from && post.date <= to);
  const top = listed.byImpressions
    .filter((post) => post.date >= from)
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, 5)
    .map((post) => ({ label: postLabel(post.url), date: post.date, impressions: post.impressions }));

  const stats = {
    from,
    to,
    year: wrappedYear(from, to),
    impressions,
    reach: readReach(sheets),
    interactions: sum(daily, 'interactions'),
    followers: readFollowers(sheets),
    postCount: published.length,
    postCountIsMinimum: listed.byImpressions.length >= MAX_LISTED_POSTS,
    top,
    months: groupByMonth(daily),
    bestDay: daily.reduce((best, day) => (day.impressions > best.impressions ? day : best)),
    hashtag: favouriteHashtag(published),
    places: readPlaces(sheets),
  };
  stats.genre = chooseGenre(stats, published.map((post) => weekday(post.date)));

  return { stats, firstName: firstNameFrom(fileName), profile: profileFrom(listed.byImpressions) };
}

/* ---------- lecture de chaque feuille ---------- */

/** Feuille « Engagement » : date | impressions | interactions */
function readDaily(sheets) {
  const rows = sheets
    .map((sheet) => sheet.filter((row) => isDate(row[0])))
    .find((dated) => dated.length > 6 && isNumber(dated[0][1]) && isNumber(dated[0][2]));
  if (!rows) throw new ImportError(comesFromLinkedIn(sheets) ? 'wrong-export' : 'not-linkedin');

  const toIso = dateParser(rows.map((row) => row[0]));
  const daily = rows
    .map((row) => ({ date: toIso(row[0]), impressions: toNumber(row[1]), interactions: toNumber(row[2]) }))
    .sort((a, b) => a.date.localeCompare(b.date));
  daily.toIso = toIso; // le même format de date sert pour les autres feuilles
  return daily;
}

/** Un autre export LinkedIn : un seul post, ou les abonnés sans les vues. */
function comesFromLinkedIn(sheets) {
  return sheets.flat(2).some((cell) => /linkedin\.com/i.test(cell || ''))
    || sheets.some((sheet) => sheet.filter((row) => isDate(row[0]) && isNumber(row[1])).length > 6);
}

/** Feuille « Abonnés » : date | nouveaux abonnés */
function readFollowers(sheets) {
  const rows = sheets
    .map((sheet) => sheet.filter((row) => isDate(row[0])))
    .find((dated) => dated.length > 6 && isNumber(dated[0][1]) && !dated[0][2]);
  return (rows || []).reduce((total, row) => total + toNumber(row[1]), 0);
}

/** Feuille « Meilleurs posts » : deux tableaux côte à côte (interactions, puis impressions) */
function readPosts(sheets, toIso) {
  const isLink = (cell) => /linkedin\.com/.test(cell || '');
  const sheet = sheets.find((rows) => rows.some((row) => isLink(row[0]) && isLink(row[4]))) || [];
  const all = new Map();
  const byImpressions = [];

  for (const row of sheet) {
    if (isLink(row[0]) && isDate(row[1])) all.set(row[0], toIso(row[1]));
    if (isLink(row[4]) && isDate(row[5])) {
      all.set(row[4], toIso(row[5]));
      byImpressions.push({ url: row[4], date: toIso(row[5]), impressions: toNumber(row[6]) });
    }
  }
  return { all: [...all].map(([url, date]) => ({ url, date })), byImpressions };
}

/** Feuille « Découverte » : la plus petite, 3e ligne = membres touchés */
function readReach(sheets) {
  const sheet = sheets.find((rows) => rows.length > 0 && rows.length < 8
    && !rows.some((row) => isDate(row[0]) || /linkedin/.test(row[0] || '')));
  return toNumber(sheet?.[2]?.[1]);
}

/** Feuille « Données démographiques » : catégorie | valeur | pourcentage */
function readPlaces(sheets) {
  const isPlace = /^(lieu|location|ubicaci|standort|localiza|località)/i;
  const sheet = sheets.find((rows) => rows.filter((row) => /%/.test(row[2] || '')).length > 5) || [];
  return sheet
    .filter((row) => isPlace.test(row[0]) && !/</.test(row[2])) // on ignore les « < 1 % »
    .slice(0, 4)
    .map((row) => ({
      name: row[1].replace(/ et périphérie|^Greater | Metropolitan.*| Area$|,.*$/g, ''),
      percent: parseFloat(row[2].replace(',', '.')),
    }));
}

/* ---------- posts et hashtags ---------- */

/** Le fichier ne donne pas le titre des posts : on récupère les mots de leur lien. */
function wordsFromUrl(url) {
  let slug = url.split('/posts/')[1] || '';
  try { slug = decodeURIComponent(slug); } catch { /* lien mal encodé : on le garde tel quel */ }
  slug = slug
    .replace(/^[^_]*_/, '')
    .replace(/-(share|ugcPost|activity)-\d.*$/, '')
    .replace(/aez/g, 'é'); // LinkedIn écrit parfois « daezveloppement »
  return slug ? slug.split('-') : [];
}

/** LinkedIn met 3 hashtags au maximum dans le lien ; au-delà, c'est une phrase. */
const areHashtags = (words) => words.length > 0 && words.length <= 3;

export function postLabel(url) {
  const words = wordsFromUrl(url);
  if (!words.length) return 'Post sans titre';
  if (areHashtags(words)) return words.map((word) => `#${word}`).join(' ');
  const start = words.slice(0, 4).join(' ');
  return `${start[0].toUpperCase()}${start.slice(1)}…`;
}

function favouriteHashtag(posts) {
  const counts = new Map();
  for (const { url } of posts) {
    const words = wordsFromUrl(url);
    if (areHashtags(words)) new Set(words).forEach((word) => counts.set(word, (counts.get(word) || 0) + 1));
  }
  const [name, count] = [...counts].sort((a, b) => b[1] - a[1])[0] || [];
  return count > 1 ? { name, count } : null;
}

/* ---------- petits outils ---------- */

const sum = (rows, key) => rows.reduce((total, row) => total + row[key], 0);
const toNumber = (text) => Number(String(text ?? '').replace(/\D/g, '')) || 0;
const isNumber = (text) => /^[\d\s.,]+$/.test(text || '');
const weekday = (iso) => WEEKDAYS[new Date(`${iso}T12:00`).getDay()];

const isExcelDate = (text) => /^\d{5}$/.test(text) && Number(text) > 40000 && Number(text) < 60000;
const isDate = (text) => isExcelDate(text) || isWrittenDate(text || '');

/** Une date écrite et possible : « 45/13/2026 » est ignoré. */
function isWrittenDate(text) {
  if (!/^\d{1,4}[/.-]\d{1,2}[/.-]\d{1,4}$/.test(text)) return false;
  const [a, b, c] = text.split(/\D/).map(Number);
  const [first, second] = a > 31 ? [b, c] : [a, b];
  return first >= 1 && second >= 1 && Math.min(first, second) <= 12 && Math.max(first, second) <= 31;
}

/** 27/12/2025 en France, 12/27/2025 aux États-Unis : on devine avec l'ensemble des dates. */
function dateParser(samples) {
  const monthFirst = samples.some((text) => !isExcelDate(text) && Number(text.split(/\D/)[1]) > 12);
  const pad = (number) => String(number).padStart(2, '0');

  return (text) => {
    if (isExcelDate(text)) return new Date((Number(text) - 25569) * 86400000).toISOString().slice(0, 10);
    let [day, month, year] = text.split(/\D/).map(Number);
    if (day > 31) [day, year] = [year, day]; // 2025-12-27
    else if (monthFirst) [day, month] = [month, day];
    if (year < 100) year += 2000;
    return `${year}-${pad(month)}-${pad(day)}`;
  };
}

function groupByMonth(daily) {
  const months = new Map();
  for (const { date, impressions } of daily) {
    const month = date.slice(0, 7);
    months.set(month, (months.get(month) || 0) + impressions);
  }
  return [...months].slice(-12).map(([month, impressions]) => ({ month, impressions }));
}

const firstNameFrom = (fileName) => fileName.match(/^AggregateAnalytics[_ ]([^_ \d]+)/)?.[1] || '';

function profileFrom(posts) {
  const id = posts[0]?.url.match(/posts\/([^_/]+)_/)?.[1];
  return id ? `linkedin.com/in/${id}` : '';
}
