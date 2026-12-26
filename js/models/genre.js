import { formatNumber, monthName, weekdayName } from './dates.js';

/**
 * Le « genre de l'année » : un trait principal, et parfois une touche secondaire.
 *
 * Chaque règle mesure quelque chose de réel et le compare à un seuil :
 * score = valeur / seuil. Le plus gros score gagne, même sous 1 : il n'y a donc
 * pas de genre « par défaut ». La touche secondaire, elle, doit dépasser son seuil.
 *
 * Les seuils sont des choix de départ, à ajuster avec de vrais fichiers.
 * Pour ajouter un genre : une règle de plus dans la liste, et un test.
 *
 * @param {object} stats les statistiques de l'année
 * @param {string[]} dates les dates de publication (« 2026-09-05 »)
 */
export function chooseGenre(stats, dates) {
  if (!stats.postCount) return null; // aucun post connu : rien à raconter

  const ranked = rules(measure(stats, dates))
    .filter((rule) => rule.applies)
    .map((rule) => ({ ...rule, score: Math.min(rule.score, MAX_SCORE) }))
    .sort((a, b) => b.score - a.score);

  const [main] = ranked;
  const touch = ranked.find((rule) => rule.family !== main.family && rule.score >= 1);
  const tags = touch
    ? [`avec une touche ${/^[AÉE]/.test(touch.name) ? 'd’' : 'de '}${touch.name}`, touch.short]
    : [stats.hashtag && `#${stats.hashtag.name}`, plural(stats.postCount, 'post'), stats.places[0]?.name].filter(Boolean);
  return { name: main.name, reason: main.reason, tags };
}

const MAX_SCORE = 2; // évite qu'une seule règle écrase toutes les autres
const FEW_POSTS = 4;
const POSTS_FOR_HABITS = 8; // en dessous, un jour préféré n'est que du hasard

/** family : deux traits de la même famille diraient la même chose, on n'en garde qu'un. */
function rules(m) {
  return [
    {
      name: 'Perle rare',
      family: 'rythme',
      applies: m.posts >= 1 && m.posts <= FEW_POSTS,
      score: 1.2,
      reason: `${plural(m.posts, 'post')} dans l’année, ${formatNumber(m.views)} vues`,
      short: plural(m.posts, 'post'),
    },
    {
      name: 'Métronome',
      family: 'rythme',
      applies: m.posts >= 52,
      score: m.posts / 35,
      reason: `Au moins ${m.posts} posts, plus d’un par semaine`,
      short: `${m.posts} posts`,
    },
    {
      name: 'Fil rouge',
      family: 'rythme',
      applies: m.posts > FEW_POSTS,
      score: m.activeMonths / Math.min(9, m.posts * 0.85),
      reason: `Des posts pendant ${m.activeMonths} mois sur 12`,
      short: `${m.activeMonths} mois sur 12`,
    },
    {
      name: 'Coup d’éclat',
      family: 'pic',
      applies: m.posts > FEW_POSTS,
      // avec peu de posts, le meilleur pèse forcément lourd : le seuil s'adapte (pareil pour le mois)
      score: m.topShare / Math.max(0.2, 2.5 / m.posts),
      reason: `Un seul post fait ${percent(m.topShare)} de mes vues`,
      short: `${percent(m.topShare)} des vues`,
    },
    {
      name: 'Feu d’artifice',
      family: 'pic',
      applies: m.posts > FEW_POSTS,
      score: m.monthShare / Math.max(0.35, 0.25 + 2 / m.posts),
      reason: `${percent(m.monthShare)} de mes vues en ${m.bestMonth}`,
      short: `${percent(m.monthShare)} en ${m.bestMonth}`,
    },
    {
      name: 'Écho',
      family: 'réaction',
      applies: m.views >= 1000,
      score: m.reactionRate / 0.05,
      reason: `${decimal(m.reactionRate * 100)} interactions pour 100 vues`,
      short: `${decimal(m.reactionRate * 100)} pour 100 vues`,
    },
    {
      name: 'Aimant à abonnés',
      family: 'audience',
      applies: m.reach >= 500 && m.followers >= 50,
      score: m.followers / m.reach / 0.1,
      reason: `${formatNumber(m.followers)} nouveaux abonnés en un an`,
      short: `+${formatNumber(m.followers)} abonnés`,
    },
    {
      name: 'Esprit week-end',
      family: 'jour',
      applies: m.habitsAreReliable,
      score: m.weekendPosts / m.posts / 0.35,
      reason: `${m.weekendPosts} posts sur ${m.posts} publiés un samedi ou un dimanche`,
      short: `${m.weekendPosts} posts sur ${m.posts}`,
    },
    {
      name: `Rendez-vous du ${m.bestDay}`,
      family: 'jour',
      applies: m.habitsAreReliable && m.bestDayPosts >= 4,
      score: m.bestDayPosts / m.posts / 0.4,
      reason: `${m.bestDayPosts} posts sur ${m.posts} publiés un ${m.bestDay}`,
      short: `${m.bestDayPosts} posts sur ${m.posts}`,
    },
  ];
}

function measure(stats, dates) {
  const days = dates.map(weekdayName);
  const [bestDay, bestDayPosts] = mostFrequent(days);
  const best = stats.months.reduce((a, b) => (b.impressions > a.impressions ? b : a));
  return {
    posts: stats.postCount,
    views: stats.impressions,
    reach: stats.reach,
    followers: stats.followers,
    // 365 jours touchent 13 mois : décembre 2025 et décembre 2026 comptent pour un seul
    activeMonths: new Set(dates.map((date) => date.slice(5, 7))).size,
    topShare: (stats.top[0]?.impressions || 0) / stats.impressions,
    monthShare: best.impressions / stats.impressions,
    bestMonth: monthName(best.month),
    reactionRate: stats.interactions / stats.impressions,
    weekendPosts: days.filter((day) => day === 'samedi' || day === 'dimanche').length,
    bestDay,
    bestDayPosts,
    // LinkedIn ne liste que les meilleurs posts : liste pleine = jours faussés
    habitsAreReliable: stats.postCount >= POSTS_FOR_HABITS && !stats.postCountIsMinimum,
  };
}

function mostFrequent(values) {
  const counts = new Map();
  values.forEach((value) => counts.set(value, (counts.get(value) || 0) + 1));
  return [...counts].sort((a, b) => b[1] - a[1])[0] || ['', 0];
}

const percent = (ratio) => `${formatNumber(ratio * 100)}\u00a0%`;
const decimal = (number) => number.toLocaleString('fr-FR', { maximumFractionDigits: 1 });
const plural = (count, word) => `${count} ${word}${count > 1 ? 's' : ''}`;
