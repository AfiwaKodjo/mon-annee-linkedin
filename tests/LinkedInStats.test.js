// Lancer avec : npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { currentWrappedYear, wrappedYear } from '../js/models/dates.js';
import { ImportError } from '../js/models/ImportError.js';
import { readCheckedFile } from '../js/models/checkFile.js';
import { importMessage } from '../js/views/importMessages.js';
import { analyseStats, postLabel } from '../js/models/LinkedInStats.js';

const link = (slug, id) => `https://www.linkedin.com/posts/jane-doe_${slug}-share-${id}-abcd`;

/** Un petit fichier inventé, avec les dates au format voulu : (jour, mois) => texte */
function fakeSheets(date) {
  const days = Array.from({ length: 28 }, (_, i) => i + 1); // novembre
  const rest = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].flatMap((m) => days.map((d) => date(d, m))); // le reste de l'année, sans vues
  const emptyDays = [...rest, ...days.slice(0, 25).map((d) => date(d, 12).replace('2026', '2025'))];
  return [
    [['Overall', 'period'], ['Impressions', '2,800'], ['Members reached', '1,234']],
    [['Date', 'Impressions', 'Engagements'], ...emptyDays.map((d) => [d, '0', '0']), ...days.map((d) => [date(d, 11), d === 10 ? '1,000' : '100', '2'])],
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
    assert.equal(stats.from, '2025-12-01');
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

const refused = (code) => (error) => error instanceof ImportError && error.code === code;

test('refuse un fichier Excel qui ne vient pas de LinkedIn', () => {
  assert.throws(() => analyseStats([[['Nom', 'Prix'], ['Café', '2']]]), refused('not-linkedin'));
  assert.throws(() => analyseStats([]), refused('not-linkedin'));
});

test('reconnaît un mauvais export LinkedIn', () => {
  assert.throws(() => analyseStats([[['Post URL', link('java-spring', 1)], ['Impressions', '300']]]), refused('wrong-export'));
  const followersOnly = fakeSheets(french).slice(3);
  assert.throws(() => analyseStats(followersOnly), refused('wrong-export'));
});

test('refuse une période trop courte ou une année sans vues', () => {
  const short = fakeSheets(french);
  short[1] = short[1].slice(-28);
  assert.throws(() => analyseStats(short), (error) => refused('too-short')(error) && error.details.days === 28);
  const quiet = fakeSheets(french);
  quiet[1] = quiet[1].map((row, i) => (i ? [row[0], '0', '0'] : row));
  assert.throws(() => analyseStats(quiet), refused('no-activity'));
});

test('accepte un fichier où il manque des feuilles', () => {
  const { stats } = analyseStats([fakeSheets(french)[1]]);
  assert.equal(stats.impressions, 3700);
  assert.deepEqual([stats.postCount, stats.followers, stats.reach, stats.top.length, stats.places.length], [0, 0, 0, 0, 0]);
  assert.equal(stats.hashtag, null);
});

test('ignore une ligne avec une date impossible', () => {
  const sheets = fakeSheets(french);
  sheets[1].push(['45/13/2026', '999999', '1']);
  assert.equal(analyseStats(sheets).stats.impressions, 3700);
});

test('vérifie le contenu du fichier, pas seulement son nom', async () => {
  const check = (bytes, name) => readCheckedFile(new File([new Uint8Array(bytes)], name));
  await assert.rejects(check([], 'a.xlsx'), refused('empty'));
  await assert.rejects(check([0x25, 0x50, 0x44, 0x46], 'cv.pdf'), refused('not-excel'));
  await assert.rejects(check([0x25, 0x50, 0x44, 0x46], 'a.xlsx'), refused('damaged'));
  await assert.rejects(check([0x44, 0x61, 0x74, 0x65], 'posts.csv'), refused('csv'));
  await assert.rejects(check([0xd0, 0xcf, 0x11, 0xe0], 'a.xls'), refused('old-excel'));
  assert.equal((await check([0x50, 0x4b, 3, 4], 'sans-extension')).byteLength, 4);
});

test('a un message pour chaque raison de refus', () => {
  for (const code of ['empty', 'too-big', 'unreadable', 'csv', 'old-excel', 'not-excel', 'damaged', 'not-linkedin', 'wrong-export', 'too-short', 'no-activity', 'old-browser']) {
    assert.notEqual(importMessage(new ImportError(code, { days: 28 })), importMessage(new Error('inconnu')), code);
  }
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
