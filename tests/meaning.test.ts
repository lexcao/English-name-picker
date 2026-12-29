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
  assert.ok(!peace.some(m => m.entry.name === 'Fernando'), 'Fernando displayed etymology does not contain peace/daring');
  for (const m of peace) {
    const gloss = (m.reasonZh.match(/词源义为 “([^”]+)”/) || [])[1] || '';
    assert.ok(gloss && m.entry.etymology.toLowerCase().includes(gloss.toLowerCase().split(';')[0].trim()), m.entry.name + ' ' + gloss);
  }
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

test('鑫 has no reliable meaning and does not recommend Alexandria', () => {
  const parsed = parseMeaningInput('鑫', unihanDataset.chars);
  assert.ok(parsed);
  assert.equal(parsed.hasEvidence, false);
  assert.deepEqual(parsed.noMeaningChars, ['鑫']);
  assert.ok(parsed.chars[0].definition.includes('used in names'));
  const matches = recommendByMeaning(parsed, nameDataset.entries, { gender: 'all', yearRows: rows1995 });
  assert.equal(matches.length, 0);
  assert.ok(!matches.some(m => m.entry.name === 'Alexandria'));
  const html = renderMeaningResults({
    locale: 'zh', year: 1995, loading: false, failed: false, parsed, matches, visible: 12,
    selectedNames: new Set(), compareNames: new Set(), hearItLabel: '听发音', listenLabel: '朗读',
    pairingHtml: () => '', extrasHtml: () => '',
  });
  assert.ok(html.includes('没有可靠寓意'));
  assert.ok(!html.includes('Alexandria'));
});

test('子涵 does not match Olivia through earthly branch', () => {
  const parsed = parseMeaningInput('子涵', unihanDataset.chars)!;
  assert.ok(parsed.chars.find(c => c.char === '子')!.tokens.includes('child'));
  assert.ok(!parsed.chars.find(c => c.char === '子')!.tokens.includes('branch'));
  const matches = recommendByMeaning(parsed, nameDataset.entries, { gender: 'all', yearRows: rows1995 });
  assert.ok(!matches.some(m => m.entry.name === 'Olivia'), matches.map(m => m.entry.name).join(', '));
  assert.ok(!matches.some(m => m.reasonZh.includes('olive branch')));
});

test('明轩 does not treat color light as brightness, but still matches Clara', () => {
  const parsed = parseMeaningInput('明轩', unihanDataset.chars)!;
  const matches = recommendByMeaning(parsed, nameDataset.entries, { gender: 'all', yearRows: rows1995 });
  const names = matches.map(m => m.entry.name);
  assert.ok(!names.includes('Adam'), names.join(', '));
  assert.ok(names.includes('Clara'), names.join(', '));
  const clara = matches.find(m => m.entry.name === 'Clara')!;
  assert.ok(clara.reasonZh.includes('Unihan'));
  assert.ok(clara.reasonZh.includes('bright'));
  const xuan = matches.filter(m => m.matchedChars.includes('轩'));
  for (const m of xuan) {
    assert.ok(m.reasonZh.includes('Unihan 释义'), m.reasonZh);
    assert.ok(!m.reasonZh.includes('寓意「宏大'), m.reasonZh);
  }
});

test('智慧 still recommends Sophia', () => {
  const parsed = parseMeaningInput('智慧', unihanDataset.chars)!;
  const matches = recommendByMeaning(parsed, nameDataset.entries, { gender: 'all', yearRows: rows1995 });
  assert.ok(matches.slice(0, 5).some(m => m.entry.name === 'Sophia'));
});

function glossShownInEtymology(reason: string, etymology: string): boolean {
  const gloss = (reason.match(/词源义为 “([^”]+)”/) || [])[1] || '';
  if (!gloss) return false;
  const hay = etymology.toLowerCase();
  return gloss.split(';').map(s => s.trim().toLowerCase()).filter(Boolean).every(part => {
    if (hay.includes(part)) return true;
    const words = part.match(/[a-z]{3,}/g) || [];
    return words.length > 0 && words.every(w => new RegExp('(^|[^a-z])' + w + '([^a-z]|$)').test(hay));
  });
}

test('glosses absent from the displayed etymology are not used: Eleanor, Keith, Fernando', () => {
  const ming = recommendByMeaning(parseMeaningInput('明轩', unihanDataset.chars)!, nameDataset.entries, { gender: 'all', yearRows: rows1995 });
  assert.ok(!ming.some(m => m.entry.name === 'Eleanor'), ming.map(m => m.entry.name).join(', '));
  assert.ok(ming.some(m => m.entry.name === 'Clara'));

  const zi = recommendByMeaning(parseMeaningInput('子涵', unihanDataset.chars)!, nameDataset.entries, { gender: 'all', yearRows: rows1995 });
  assert.ok(!zi.some(m => m.entry.name === 'Keith'), zi.map(m => m.entry.name).join(', '));
  assert.ok(!zi.some(m => m.entry.name === 'Olivia'));

  const brave = recommendByMeaning(parseMeaningInput('勇敢', unihanDataset.chars)!, nameDataset.entries, { gender: 'all', yearRows: rows1995 });
  assert.ok(!brave.some(m => m.entry.name === 'Fernando'), brave.map(m => m.entry.name).join(', '));

  for (const q of ['明轩', '子涵', '勇敢', '智慧', '优雅', '浩然']) {
    const matches = recommendByMeaning(parseMeaningInput(q, unihanDataset.chars)!, nameDataset.entries, { gender: 'all', yearRows: rows1995 });
    for (const m of matches) {
      assert.ok(glossShownInEtymology(m.reasonZh, m.entry.etymology), q + ' ' + m.entry.name + ' ' + m.reasonZh);
    }
  }
});

test('xyzzy is not treated as meaning evidence', () => {
  const parsed = parseMeaningInput('xyzzy', unihanDataset.chars);
  assert.ok(parsed);
  assert.equal(parsed.hasEvidence, false);
  const matches = recommendByMeaning(parsed, nameDataset.entries, { gender: 'all', yearRows: rows1995 });
  assert.equal(matches.length, 0);
  const wisdom = parseMeaningInput('wisdom', unihanDataset.chars);
  assert.ok(wisdom?.hasEvidence);
});

test('English bright and grace do not use theme expansion', () => {
  const bright = recommendByMeaning(parseMeaningInput('bright', unihanDataset.chars)!, nameDataset.entries, { gender: 'all', yearRows: rows1995 });
  const brightNames = bright.map(m => m.entry.name);
  for (const bad of ['Barry', 'Whitney', 'Jade', 'Margaret', 'Catherine']) {
    assert.ok(!brightNames.includes(bad), 'bright should not include ' + bad + ': ' + brightNames.join(', '));
  }
  assert.ok(brightNames.includes('Clara') || brightNames.includes('Albert'), brightNames.join(', '));
  for (const m of bright) {
    const gloss = (m.reasonZh.match(/词源义为 “([^”]+)”/) || [])[1] || '';
    assert.ok(/bright/i.test(gloss) || /bright/i.test(m.entry.etymology), m.entry.name + ' ' + gloss);
    assert.ok(m.entry.etymology.toLowerCase().includes(gloss.toLowerCase().split(';')[0].trim()), m.entry.name + ' gloss not in etymology');
  }

  const grace = recommendByMeaning(parseMeaningInput('grace', unihanDataset.chars)!, nameDataset.entries, { gender: 'all', yearRows: rows1995 });
  const graceNames = grace.map(m => m.entry.name);
  for (const bad of ['Aubrey', 'Blake']) {
    assert.ok(!graceNames.includes(bad), 'grace should not include ' + bad + ': ' + graceNames.join(', '));
  }
  assert.ok(graceNames.includes('Grace') || graceNames.includes('Hannah'), graceNames.join(', '));
});

test('meaning results show a concise reason and keep sourced details expandable', () => {
  const parsed = parseMeaningInput('明轩', unihanDataset.chars)!;
  const matches = recommendByMeaning(parsed, nameDataset.entries, { gender: 'all', yearRows: rows1995 });
  const base = {
    locale: 'zh' as const, year: 1995, loading: false, failed: false, parsed, matches, visible: 12,
    selectedNames: new Set<string>(), compareNames: new Set<string>(), hearItLabel: '听发音', listenLabel: '朗读',
    pairingHtml: () => '<p>Clara Chen</p>', extrasHtml: () => '<p>work preview</p>',
  };
  const html = renderMeaningResults(base);
  assert.ok(html.includes('对应「明」'));
  assert.ok(html.includes('Clara'));
  assert.ok(!html.includes('<div class="meaning-parsed"><div class="meaning-parsed-row"></div>'));
  const clara = matches.find(m => m.entry.name === 'Clara')!;
  assert.ok(html.includes('data-meaning-disclosure="name:Clara"><summary'));
  assert.ok(html.includes(clara.entry.sourceUrl));
  const open = renderMeaningResults({ ...base, openDetails: new Set(['name:Clara']) });
  assert.ok(open.includes('data-meaning-disclosure="name:Clara" open>'));
  assert.ok(open.includes('Clara Chen'));
  assert.ok(open.includes('work preview'));
});
