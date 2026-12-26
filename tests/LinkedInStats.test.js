// Lancer avec : npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { currentWrappedYear, wrappedYear } from '../js/models/dates.js';
import { analyseStats, postLabel } from '../js/models/LinkedInStats.js';

const link = (slug, id) => `https://www.linkedin.com/posts/jane-doe_${slug}-share-${id}-abcd`;

/** Un petit fichier inventé, avec les dates au format voulu : (jour, mois) => texte */
function fakeSheets(date) {
  const days = Array.from({ length: 28 }, (_, i) => i + 1);
  return [
    [['Overall', 'period'], ['Impressions', '2,800'], ['Members reached', '1,234']],
    [['Date', 'Impressions', 'Engagements'], ...days.map((d) => [date(d, 11), d === 10 ? '1,000' : '100', '2'])],
    [
      ['Post URL', 'Date', 'Engagements', '', 'Post URL', 'Date', 'Impressions'],
      [link('java-spring', 1), date(3, 11), '9', '', link('java-tips', 2), date(10, 11), '900'],
      [link('java-tips', 2), date(10, 11), '5', '', link('java-spring', 1), date(3, 11), '300'],
      ['', '', '', '', link('old-post', 3), '1/1/2020', '4000'],
    ],
    [['Total followers', '500'], ['Date', 'New followers'], ...days.map((d) => [date(d, 11), '1'])],
    [
      ['Top Demographics', 'Value', 'Percentage'],
      ['Location', 'Greater Paris Metropolitan Region', '20%'], ['Location', 'Lomé', '10%'], ['Location', 'Lyon', '< 1%'],
      ['Seniority', 'Entry', '30%'], ['Seniority', 'Senior', '20%'], ['Seniority', 'Manager', '5%'], ['Seniority', 'CEO', '1%'],
    ],
  ];
}
const french = (day, month) => `${day}/${month}/2026`;
const american = (day, month) => `${month}/${day}/2026`;

for (const [name, format] of [['françaises', french], ['américaines', american]]) {
  test(`calcule les statistiques avec des dates ${name}`, () => {
    const { stats, firstName, profile } = analyseStats(fakeSheets(format), 'AggregateAnalytics_Jane_Doe_2026.xlsx');
    assert.equal(stats.from, '2026-11-01');
    assert.equal(stats.to, '2026-11-28');
    assert.equal(stats.impressions, 27 * 100 + 1000);
    assert.equal(stats.bestDay.date, '2026-11-10');
    assert.equal(stats.reach, 1234);
    assert.equal(stats.followers, 28);
    assert.equal(stats.interactions, 56);
    assert.equal(stats.postCount, 2);
    assert.deepEqual(stats.top.map((post) => post.impressions), [900, 300]);
    assert.deepEqual(stats.hashtag, { name: 'java', count: 2 });
    assert.deepEqual(stats.places, [{ name: 'Paris', percent: 20 }, { name: 'Lomé', percent: 10 }]);
    assert.equal(firstName, 'Jane');
    assert.equal(profile, 'linkedin.com/in/jane-doe');
  });
}

test('refuse un fichier qui ne vient pas de LinkedIn', () => {
  assert.throws(() => analyseStats([[['Nom', 'Prix'], ['Café', '2']]]));
});

test('nomme un post d’après son lien', () => {
  assert.equal(postLabel(link('java-spring', 1)), '#java #spring');
  assert.equal(postLabel(link('je-vous-partage-un-petit-tips', 1)), 'Je vous partage un…');
});

test('raconte la bonne année, même en janvier', () => {
  assert.equal(wrappedYear('2025-12-27', '2026-12-26'), '2026');
  assert.equal(wrappedYear('2026-01-15', '2027-01-14'), '2026');
  assert.equal(currentWrappedYear(new Date('2026-12-26')), '2026');
  assert.equal(currentWrappedYear(new Date('2027-01-20')), '2026');
});
