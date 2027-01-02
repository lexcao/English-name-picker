import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { effectiveSsaRank, getPopularityTier, matchesPopularityTier } from '../src/popularity.ts';
import { buildUnisexList, type Row } from '../src/unisex.ts';
import { assessPronunciation } from '../src/pronunciation.ts';
import { parseInput, recommend, setDictionary } from '../src/phonetic.ts';
import { parseMeaningInput, recommendByMeaning } from '../src/meaning.ts';

const json = (path: string) => JSON.parse(readFileSync(path, 'utf8'));
const male: Row[] = json('public/data/1995-male.json');
const female: Row[] = json('public/data/1995-female.json');

test('tier boundaries and invalid ranks', () => {
  for (const [rank, tier] of [[1, 'top'], [100, 'top'], [101, 'common'], [300, 'common'], [301, 'rare'], [1000, 'rare'], [0, null], [-1, null], [1001, null], [NaN, null], [Infinity, null], [1.5, null]] as const) {
    assert.equal(getPopularityTier(rank), tier);
    assert.equal(matchesPopularityTier(rank, 'all'), tier !== null);
    for (const candidate of ['top', 'common', 'rare'] as const) {
      assert.equal(matchesPopularityTier(rank, candidate), tier === candidate, `rank ${rank}, tier ${candidate}`);
    }
  }
  for (let rank = 1; rank <= 1000; rank++) assert.ok(matchesPopularityTier(rank, 'all'));
});

test('unisex uses original ranks and real uncommon names exist', () => {
  assert.equal(getPopularityTier(effectiveSsaRank({rank: 1, maleRank: 50, femaleRank: 400}, true)), 'top');
  assert.equal(getPopularityTier(effectiveSsaRank({rank: 1, maleRank: 420, femaleRank: 510}, true)), 'rare');
  const list = buildUnisexList(male, female);
  assert.ok(list.some(p => matchesPopularityTier(effectiveSsaRank(p, true), 'rare')));
  for (const p of list) {
    assert.equal(p.maleRank, male.find(r => r.name.toLowerCase() === p.name.toLowerCase())!.rank);
    assert.equal(p.femaleRank, female.find(r => r.name.toLowerCase() === p.name.toLowerCase())!.rank);
  }
});

test('tiers combine with initial, unisex, pronunciation and recommendations', () => {
  const list = buildUnisexList(male, female);
  const filtered = list.filter(p => matchesPopularityTier(effectiveSsaRank(p, true), 'rare') && p.name.startsWith('J') && assessPronunciation(p.name).isEasy);
  assert.ok(filtered.length);
  setDictionary(readFileSync('src/pinyin-dict.txt', 'utf8'));
  const sounds = recommend(parseInput('浩然')!, filtered);
  assert.ok(sounds.length);
  assert.ok(sounds.every(({person}) => filtered.includes(person)));
  const meanings = json('public/data/name-meanings.json');
  const unihan = json('public/data/unihan-meanings.json');
  const candidates = recommendByMeaning(parseMeaningInput('浩然', unihan.chars)!, meanings.entries, { gender: 'all', yearRows: list });
  const matching = candidates.filter(match => filtered.some(row => row.name.toLowerCase() === match.entry.name.toLowerCase()));
  assert.ok(candidates.length);
  assert.ok(matching.every(match => filtered.some(row => row.name.toLowerCase() === match.entry.name.toLowerCase())));
});
