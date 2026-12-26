import { formatNumber } from './dates.js';

/**
 * Le « genre de l'année ». Chaque règle a une condition et un score :
 * le genre retenu est celui qui a le plus gros score.
 * Pour inventer un nouveau genre, ajoute une règle dans la liste.
 */
export function chooseGenre(stats, weekdays) {
  const total = stats.postCount;
  const weekend = weekdays.filter((day) => day === 'samedi' || day === 'dimanche').length;
  const favourite = mostFrequent(weekdays);
  const topShare = stats.impressions ? (stats.top[0]?.impressions || 0) / stats.impressions : 0;

  const rules = [
    {
      name: 'Métronome',
      reason: 'Plus d’un post par semaine en moyenne',
      applies: total >= 52,
      score: 2,
    },
    {
      name: 'Esprit week-end',
      reason: `${weekend} posts sur ${total} publiés un samedi ou un dimanche`,
      applies: total >= 8,
      score: weekend / total / 0.3,
    },
    {
      name: 'Coup d’éclat',
      reason: `Un seul post fait ${formatNumber(topShare * 100)}\u00a0% de mes impressions`,
      applies: total >= 5,
      score: topShare / 0.2,
    },
    {
      name: `Rendez-vous du ${favourite.day}`,
      reason: `${favourite.count} posts sur ${total} publiés un ${favourite.day}`,
      applies: total >= 8,
      score: favourite.count / total / 0.28,
    },
    {
      name: 'Esprit libre', // si rien d'autre ne ressort
      reason: 'Je publie quand j’ai quelque chose à dire',
      applies: true,
      score: 0.9,
    },
  ];

  const { name, reason } = rules.filter((rule) => rule.applies).sort((a, b) => b.score - a.score)[0];
  const tags = [stats.hashtag && `#${stats.hashtag.name}`, `${total} posts`, stats.places[0]?.name].filter(Boolean);
  return { name, reason, tags };
}

function mostFrequent(days) {
  const counts = {};
  days.forEach((day) => { counts[day] = (counts[day] || 0) + 1; });
  const [day, count] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0] || ['', 0];
  return { day, count };
}
