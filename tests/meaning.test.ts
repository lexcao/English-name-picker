import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  parseMeaningInput,
  recommendByMeaning,
  type NameMeaningDataset,
  type UnihanDataset,
  type YearNameRow,
} from '../src/meaning.ts';
import { renderMeaningResults } from '../src/meaning-view.ts';

const root = resolve(import.meta.dirname, '..');
const nameDataset: NameMeaningDataset = JSON.parse(
  readFileSync(resolve(root, 'public/data/name-meanings.json'), 'utf8'),
);
const unihanDataset: UnihanDataset = JSON.parse(
  readFileSync(resolve(root, 'public/data/unihan-meanings.json'), 'utf8'),
);
const rows1995: YearNameRow[] = [
  ...JSON.parse(readFileSync(resolve(root, 'public/data/1995-male.json'), 'utf8')),
  ...JSON.parse(readFileSync(resolve(root, 'public/data/1995-female.json'), 'utf8')),
];

test('meaning dataset has valid attribution and sourced entries', () => {
  assert.equal(nameDataset.source.name, 'English Wiktionary');
  assert.equal(nameDataset.source.license, 'CC BY-SA 4.0');
  assert.equal(unihanDataset.source.name, 'Unicode Unihan Database');
  assert.equal(unihanDataset.source.license, 'Unicode License v3');
  assert.ok(nameDataset.entries.length >= 250, 'should have substantial sourced coverage');
  for (const e of nameDataset.entries) {
    assert.ok(e.sourceUrl.startsWith('https://en.wiktionary.org/wiki/'), `missing sourceUrl for ${e.name}`);
    assert.ok(e.glosses.length > 0, `missing glosses for ${e.name}`);
    assert.ok(e.etymology.length >= 10, `missing etymology for ${e.name}`);
  }
});

test('Chinese name 浩然 resolves Unihan definitions and recommends sourced names', () => {
  const parsed = parseMeaningInput('浩然', unihanDataset.chars);
  assert.ok(parsed);
  assert.equal(parsed.kind, 'chinese');
  assert.equal(parsed.chars.length, 2);
  assert.ok(parsed.chars[0].definition.includes('great'));
  const matches = recommendByMeaning(parsed, nameDataset.entries, { gender: 'male', yearRows: rows1995 });
  assert.ok(matches.length > 0);
  assert.ok(matches.every(m => m.entry.genders.includes('male')));
  assert.ok(matches[0].reasonZh.includes('词源义'));
});

test('Chinese name 明轩 matches bright/shining names like Clara and Albert', () => {
  const parsed = parseMeaningInput('明轩', unihanDataset.chars);
  assert.ok(parsed);
  const matches = recommendByMeaning(parsed, nameDataset.entries, { gender: 'all', yearRows: rows1995 });
  const names = matches.slice(0, 10).map(m => m.entry.name);
  assert.ok(names.includes('Clara'), `expected Clara in ${names.join(', ')}`);
  assert.ok(names.includes('Albert'), `expected Albert in ${names.join(', ')}`);
});

test('Meaning keywords 智慧 / 勇敢 / 优雅 / 和平 match accurate etymologies', () => {
  const wisdom = recommendByMeaning(parseMeaningInput('智慧', unihanDataset.chars)!, nameDataset.entries, { gender: 'female', yearRows: rows1995 });
  assert.ok(wisdom.slice(0, 5).some(m => m.entry.name === 'Sophia'));

  const brave = recommendByMeaning(parseMeaningInput('勇敢', unihanDataset.chars)!, nameDataset.entries, { gender: 'male', yearRows: rows1995 });
  assert.ok(brave.slice(0, 5).some(m => m.entry.name === 'Ethan' || m.entry.name === 'Wyatt'));
  assert.ok(!brave.slice(0, 10).some(m => m.entry.name === 'Jessica'), 'must not false-match auxiliary verb will');

  const grace = recommendByMeaning(parseMeaningInput('优雅', unihanDataset.chars)!, nameDataset.entries, { gender: 'female', yearRows: rows1995 });
  assert.ok(grace.slice(0, 5).some(m => m.entry.name === 'Grace' || m.entry.name === 'Hannah'));

  const peace = recommendByMeaning(parseMeaningInput('和平', unihanDataset.chars)!, nameDataset.entries, { gender: 'all', yearRows: rows1995 });
  assert.ok(peace.slice(0, 5).some(m => m.entry.name === 'Olivia' || m.entry.name === 'Fernando'));
});

test('English keyword wisdom matches Sophia and Sofia', () => {
  const parsed = parseMeaningInput('wisdom', unihanDataset.chars);
  assert.ok(parsed);
  assert.equal(parsed.kind, 'english');
  const matches = recommendByMeaning(parsed, nameDataset.entries, { gender: 'all', yearRows: rows1995 });
  assert.ok(matches.slice(0, 3).some(m => m.entry.name === 'Sophia'));
});

test('Invalid or unmatched queries do not fabricate recommendations', () => {
  assert.equal(parseMeaningInput('   ', unihanDataset.chars), null);
  assert.equal(parseMeaningInput('12345!!!', unihanDataset.chars), null);
  const obscure = parseMeaningInput('zzzzqxj', unihanDataset.chars);
  assert.ok(obscure);
  const matches = recommendByMeaning(obscure, nameDataset.entries, { gender: 'all', yearRows: rows1995 });
  assert.equal(matches.length, 0);
});

test('renderMeaningResults outputs attribution, compare action, and surname pairing hook', () => {
  const parsed = parseMeaningInput('清雅', unihanDataset.chars)!;
  const matches = recommendByMeaning(parsed, nameDataset.entries, { gender: 'female', yearRows: rows1995, limit: 3 });
  const html = renderMeaningResults({
    locale: 'zh',
    year: 1995,
    loading: false,
    failed: false,
    parsed,
    matches,
    visible: 12,
    selectedNames: new Set(),
    compareNames: new Set(),
    hearItLabel: '听发音',
    listenLabel: '朗读',
    pairingHtml: name => `<div class="mock-pairing">${name} Chen</div>`,
    extrasHtml: () => '',
  });
  assert.ok(html.includes('English Wiktionary (CC BY-SA 4.0)'));
  assert.ok(html.includes('Unicode Unihan Database'));
  assert.ok(html.includes('data-add-compare='));
  assert.ok(html.includes('mock-pairing'));
});
