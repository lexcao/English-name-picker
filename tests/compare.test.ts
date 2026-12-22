import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import {
  normalizeCompareNames,
  buildShareUrl,
  parseShareParams,
  analyzeNameTrend,
  classifyEraTag,
  rankToNormalizedY,
  splitTrendSegments,
  type TrendDataset,
} from '../src/compare.ts';

const trendsPath = fileURLToPath(new URL('../public/data/trends.json', import.meta.url));
const trends: TrendDataset = JSON.parse(await readFile(trendsPath, 'utf8'));

test('normalizeCompareNames deduplicates, formats, filters invalid tokens and caps at 6', () => {
  const out = normalizeCompareNames([
    ' oliver ',
    'OLIVER',
    'liam',
    'noah',
    '123bad',
    '<script>',
    'emma',
    'charlotte',
    'sophia',
    'james',
  ]);
  assert.deepEqual(out, ['Oliver', 'Liam', 'Noah', 'Emma', 'Charlotte', 'Sophia']);
});

test('buildShareUrl and parseShareParams round-trip cleanly and tolerate invalid inputs', () => {
  const url = buildShareUrl('https://lexcao.io/English-name-picker/#/browser', {
    names: ['Oliver', 'Liam', 'Noah'],
    year: 1994,
    gender: 'male',
  });
  assert.equal(
    url,
    'https://lexcao.io/English-name-picker/?compare=Oliver%2CLiam%2CNoah&year=1994&gender=male#/compare'
  );

  const parsed = parseShareParams(new URL(url).search, [1880, 2025]);
  assert.deepEqual(parsed, {
    names: ['Oliver', 'Liam', 'Noah'],
    year: 1994,
    gender: 'male',
  });

  // Auto gender omits gender param
  const autoUrl = buildShareUrl('https://lexcao.io/English-name-picker/', {
    names: ['Emma', 'Oliver'],
    year: 2000,
    gender: 'auto',
  });
  assert.equal(new URL(autoUrl).searchParams.get('gender'), null);
  assert.deepEqual(parseShareParams(new URL(autoUrl).search, [1880, 2025]), {
    names: ['Emma', 'Oliver'],
    year: 2000,
    gender: 'auto',
  });

  // Out-of-range year & garbage tokens are safely handled
  assert.deepEqual(parseShareParams('?compare=Oliver,999,Liam&year=1700&gender=invalid', [1880, 2025]), {
    names: ['Oliver', 'Liam'],
    year: null,
    gender: 'auto',
  });

  assert.equal(parseShareParams('?compare=123,@@@', [1880, 2025]), null);
  assert.equal(parseShareParams('', [1880, 2025]), null);
});

test('real SSA trends classify classic, rising, vintage and era-peak names objectively', () => {
  const james = analyzeNameTrend({
    name: 'James',
    colorIndex: 0,
    preferredGender: 'auto',
    dataset: trends,
    birthYear: 1995,
  });
  assert.equal(james.gender, 'male');
  assert.equal(james.eraTag, 'timeless');
  assert.ok(james.peakRank !== null && james.peakRank <= 5);
  assert.ok(james.points.length >= 25);

  const liam = analyzeNameTrend({
    name: 'Liam',
    colorIndex: 1,
    preferredGender: 'auto',
    dataset: trends,
    birthYear: 2020,
  });
  assert.equal(liam.gender, 'male');
  assert.equal(liam.eraTag, 'rising');
  assert.equal(liam.peakRank, 1);

  const jennifer = analyzeNameTrend({
    name: 'Jennifer',
    colorIndex: 2,
    preferredGender: 'auto',
    dataset: trends,
    birthYear: 1980,
  });
  assert.equal(jennifer.gender, 'female');
  assert.equal(jennifer.eraTag, 'era-peak');
  assert.equal(jennifer.peakRank, 1);

  const dorothy = analyzeNameTrend({
    name: 'Dorothy',
    colorIndex: 3,
    preferredGender: 'auto',
    dataset: trends,
    birthYear: 1930,
  });
  assert.equal(dorothy.gender, 'female');
  assert.equal(dorothy.eraTag, 'vintage');
  assert.ok(dorothy.peakYear !== null && dorothy.peakYear <= 1955);
});

test('exact birth-year SSA data merges into trend points and overrides/inserts cleanly', () => {
  const res = analyzeNameTrend({
    name: 'Oliver',
    colorIndex: 0,
    preferredGender: 'male',
    dataset: trends,
    birthYear: 1994,
    exactBirthYear: { year: 1994, rank: 461, occurrences: 432 },
  });
  assert.equal(res.birthYearRank, 461);
  assert.equal(res.birthYearBirths, 432);
  assert.ok(res.points.some(p => p.year === 1994 && p.rank === 461));
});

test('rank scale and segment splitting preserve monotonic bounds and gap breaks', () => {
  assert.equal(rankToNormalizedY(1), 0);
  assert.equal(rankToNormalizedY(1000), 1);
  assert.ok(rankToNormalizedY(10) < rankToNormalizedY(100));
  assert.equal(classifyEraTag([], 30), 'rare');

  const segs = splitTrendSegments([
    { year: 1880, rank: 50 },
    { year: 1885, rank: 55 },
    { year: 1920, rank: 400 },
    { year: 1925, rank: 380 },
  ]);
  assert.equal(segs.length, 2);
  assert.equal(segs[0].length, 2);
  assert.equal(segs[1].length, 2);
});
