import test from 'node:test';
import assert from 'node:assert/strict';
import { chooseGenre } from '../js/models/genre.js';

/** Une année neutre : aucun trait ne ressort. On ne change que ce qu'on veut tester. */
const year = (changes = {}) => ({
  postCount: 20, postCountIsMinimum: false, impressions: 12000, reach: 5000, followers: 100, interactions: 240,
  top: [{ impressions: 1000 }], hashtag: null, places: [],
  months: Array.from({ length: 12 }, (_, i) => ({ month: `2026-${String(i + 1).padStart(2, '0')}`, impressions: 1000 })),
  ...changes,
});
/** Des posts répartis sur `months` mois, et sur toute la semaine. */
const posts = (count, months) => Array.from({ length: count }, (_, i) => `2026-${String((i % months) + 1).padStart(2, '0')}-${String(10 + (i % 7)).padStart(2, '0')}`);
const mardis = ['2026-01-06', '2026-01-13', '2026-01-20', '2026-01-27', '2026-02-03', '2026-02-10', '2026-02-17', '2026-02-24'];

test('chaque trait fort donne son genre', () => {
  const cases = [
    ['Perle rare', year({ postCount: 2 }), posts(2, 2)],
    ['Métronome', year({ postCount: 60, postCountIsMinimum: true }), posts(60, 12)],
    ['Fil rouge', year(), posts(20, 11)],
    ['Coup d’éclat', year({ top: [{ impressions: 6000 }] }), posts(20, 4)],
    ['Écho', year({ interactions: 1200 }), posts(20, 4)],
    ['Aimant à abonnés', year({ followers: 1000 }), posts(20, 4)],
    ['Rendez-vous du mardi', year({ postCount: 8 }), mardis],
  ];
  for (const [name, stats, dates] of cases) assert.equal(chooseGenre(stats, dates).name, name);

  const burst = year();
  burst.months[8].impressions = 40000;
  burst.impressions = 51000;
  const genre = chooseGenre(burst, posts(20, 4));
  assert.equal(genre.name, 'Feu d’artifice');
  assert.match(genre.reason, /78\u00a0% de mes vues en septembre/);
});

test('peu de posts ne donne pas automatiquement un coup d’éclat', () => {
  assert.equal(chooseGenre(year({ postCount: 2, top: [{ impressions: 7800 }] }), posts(2, 2)).name, 'Perle rare');
});

test('ajoute une touche seulement si un second trait est net', () => {
  assert.equal(chooseGenre(year({ interactions: 700 }), posts(20, 11)).tags[0], 'avec une touche d’Écho');
  assert.equal(chooseGenre(year(), posts(20, 11)).tags[0], '20 posts');
});

test('ne parle pas du jour préféré quand la liste des posts est incomplète', () => {
  const genre = chooseGenre(year({ postCount: 50, postCountIsMinimum: true }), Array(50).fill('2026-01-06'));
  assert.doesNotMatch(genre.name + genre.tags.join(), /Rendez-vous/);
});

test('sans aucun post, pas de genre', () => {
  assert.equal(chooseGenre(year({ postCount: 0 }), []), null);
});

test('ne compte pas deux fois le même mois de l’année', () => {
  const dates = [...posts(19, 11), '2026-12-10', '2025-12-30'];
  assert.equal(chooseGenre(year({ postCount: 21 }), dates).reason, 'Des posts pendant 12 mois sur 12');
});
