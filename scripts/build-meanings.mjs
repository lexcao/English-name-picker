#!/usr/bin/env node
/**
 * Build real, attributed name-meaning and Chinese character-meaning datasets:
 * 1. English name meanings from English Wiktionary (CC BY-SA 4.0) via MediaWiki API.
 * 2. Chinese character definitions from Unicode Unihan Database (Unicode License v3).
 *
 * Usage: node scripts/build-meanings.mjs
 * Output:
 *   public/data/name-meanings.json
 *   public/data/unihan-meanings.json
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { inflateRawSync } from 'node:zlib';

const root = fileURLToPath(new URL('..', import.meta.url));
const dataDir = resolve(root, 'public/data');
const cacheDir = resolve(tmpdir(), 'enp-meanings-cache');
const UA = 'EnglishNamePickerBot/1.0 (https://github.com/lexcao/English-name-picker)';

const LANG_NAMES = {
  la: 'Latin', 'la-lat': 'Late Latin', 'la-med': 'Medieval Latin', 'la-ecc': 'Ecclesiastical Latin',
  grc: 'Ancient Greek', 'grc-koi': 'Koine Greek', el: 'Greek',
  he: 'Hebrew', hbo: 'Biblical Hebrew', arc: 'Aramaic',
  ang: 'Old English', enm: 'Middle English', en: 'English',
  goh: 'Old High German', gmh: 'Middle High German', de: 'German',
  'gem-pro': 'Proto-Germanic', 'gmw-pro': 'Proto-West Germanic', frk: 'Frankish',
  'ine-pro': 'Proto-Indo-European',
  fro: 'Old French', frm: 'Middle French', fr: 'French', xno: 'Anglo-Norman',
  ga: 'Irish', sga: 'Old Irish', gd: 'Scottish Gaelic', cy: 'Welsh',
  non: 'Old Norse', sv: 'Swedish', da: 'Danish', no: 'Norwegian',
  es: 'Spanish', it: 'Italian', pt: 'Portuguese', 'roa-oit': 'Old Italian',
  ru: 'Russian', pl: 'Polish', cs: 'Czech', ro: 'Romanian', bg: 'Bulgarian',
  ar: 'Arabic', fa: 'Persian', sa: 'Sanskrit', hi: 'Hindi', akk: 'Akkadian', sux: 'Sumerian',
  ja: 'Japanese', zh: 'Chinese',
};

const STOP_GLOSS = new Set([
  'a', 'an', 'the', 'of', 'to', 'in', 'on', 'at', 'by', 'for', 'from', 'with', 'or', 'and',
  'as', 'be', 'is', 'are', 'was', 'were', 'who', 'which', 'that', 'this', 'one', 'ones',
  'someone', 'something', 'person', 'man', 'woman', 'boy', 'girl', 'child', 'son', 'daughter',
  'name', 'given', 'surname', 'family', 'male', 'female', 'masculine', 'feminine', 'diminutive',
  'variant', 'form', 'short', 'clipping', 'spelling', 'english', 'latin', 'greek', 'hebrew',
  'french', 'german', 'irish', 'scottish', 'welsh', 'spanish', 'italian', 'old', 'middle',
  'ancient', 'biblical', 'saint', 'st', 'king', 'queen', 'place', 'town', 'city', 'county',
  'village', 'parish', 'region', 'district', 'island', 'literally', 'lit', 'also',
  'perhaps', 'possibly', 'probably', 'meaning', 'means', 'derived', 'related', 'cognate',
  'same', 'used', 'refer', 'reference', 'after', 'borne', 'famous', 'century', 'plural',
]);

async function collectTopNames(perGender = 350) {
  const counts = { male: new Map(), female: new Map() };
  for (let y = 1960; y <= 2025; y++) {
    for (const g of ['male', 'female']) {
      const p = resolve(dataDir, `${y}-${g}.json`);
      if (!existsSync(p)) continue;
      const rows = JSON.parse(await readFile(p, 'utf8'));
      for (const r of rows) {
        counts[g].set(r.name, (counts[g].get(r.name) || 0) + r.occurrences);
      }
    }
  }
  const topMale = [...counts.male.entries()].sort((a, b) => b[1] - a[1]).slice(0, perGender);
  const topFemale = [...counts.female.entries()].sort((a, b) => b[1] - a[1]).slice(0, perGender);
  const byName = new Map();
  for (const [name, total] of topMale) byName.set(name, { name, genders: ['male'], total });
  for (const [name, total] of topFemale) {
    const existing = byName.get(name);
    if (existing) { existing.genders.push('female'); existing.total += total; }
    else byName.set(name, { name, genders: ['female'], total });
  }
  return [...byName.values()];
}

async function fetchWiktionaryPages(titles) {
  const pages = new Map();
  for (let i = 0; i < titles.length; i += 50) {
    const batch = titles.slice(i, i + 50);
    const url = 'https://en.wiktionary.org/w/api.php?' + new URLSearchParams({
      action: 'query',
      titles: batch.join('|'),
      prop: 'revisions',
      rvprop: 'content',
      rvslots: 'main',
      format: 'json',
      formatversion: '2',
      redirects: '1',
    });
    const res = await fetch(url, { headers: { 'User-Agent': UA } });
    if (!res.ok) throw new Error(`Wiktionary HTTP ${res.status}`);
    const json = await res.json();
    const redirectMap = new Map();
    for (const r of json.query?.redirects ?? []) redirectMap.set(r.from, r.to);
    for (const p of json.query?.pages ?? []) {
      if (p.missing) continue;
      const content = p.revisions?.[0]?.slots?.main?.content;
      if (content) pages.set(p.title, content);
    }
    for (const [from, to] of redirectMap.entries()) {
      if (pages.has(to) && !pages.has(from)) pages.set(from, pages.get(to));
    }
    await new Promise(r => setTimeout(r, 100));
  }
  return pages;
}

function stripWikiMarkup(s) {
  return s
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<ref[^>]*>[\s\S]*?<\/ref>/gi, '')
    .replace(/<ref[^>]*\/>/gi, '')
    .replace(/\[\[(?:[^|\]]*\|)?([^\]]+)\]\]/g, '$1')
    .replace(/''+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTemplates(text) {
  const out = [];
  let i = 0;
  while (i < text.length) {
    const start = text.indexOf('{{', i);
    if (start === -1) break;
    let depth = 0;
    let j = start;
    while (j < text.length) {
      if (text[j] === '{' && text[j + 1] === '{') { depth++; j += 2; continue; }
      if (text[j] === '}' && text[j + 1] === '}') {
        depth--;
        j += 2;
        if (depth === 0) {
          out.push(text.slice(start + 2, j - 2));
          break;
        }
        continue;
      }
      j++;
    }
    i = j;
  }
  return out;
}

function splitTopLevelPipes(tpl) {
  const parts = [];
  let cur = '';
  let depth = 0;
  for (let i = 0; i < tpl.length; i++) {
    const ch = tpl[i];
    if ((ch === '{' && tpl[i + 1] === '{') || (ch === '[' && tpl[i + 1] === '[')) {
      depth++; cur += ch + tpl[i + 1]; i++; continue;
    }
    if ((ch === '}' && tpl[i + 1] === '}') || (ch === ']' && tpl[i + 1] === ']')) {
      depth = Math.max(0, depth - 1); cur += ch + tpl[i + 1]; i++; continue;
    }
    if (ch === '|' && depth === 0) { parts.push(cur); cur = ''; continue; }
    cur += ch;
  }
  parts.push(cur);
  return parts;
}

function cleanGlossPhrase(raw) {
  let s = stripWikiMarkup(raw);
  s = s.replace(/\{\{[^}]*\}\}/g, '').replace(/[“”"']/g, '').trim();
  s = s.replace(/^(?:lit\.?|literally)\s+/i, '').trim();
  if (!s || s.length < 2 || s.length > 90) return null;
  if (/^\d+$/.test(s)) return null;
  if (/^(?:masculine|feminine|neuter|plural|singular|genitive|dative|nominative)$/i.test(s)) return null;
  return s;
}

function renderTemplateForSummary(tpl) {
  const parts = splitTopLevelPipes(tpl);
  const name = parts[0].trim().toLowerCase();
  const pos = [];
  const kv = {};
  for (const p of parts.slice(1)) {
    const eq = p.indexOf('=');
    if (eq > 0 && /^[a-z0-9_-]+$/i.test(p.slice(0, eq).trim())) {
      kv[p.slice(0, eq).trim()] = p.slice(eq + 1).trim();
    } else {
      pos.push(p.trim());
    }
  }
  if (['der', 'bor', 'inh', 'lbor', 'ubor', 'slbor', 'cal'].includes(name)) {
    const lang = LANG_NAMES[pos[1]] || pos[1] || '';
    const word = pos[2] && pos[2] !== '-' ? pos[2] : '';
    const tr = kv.tr ? ` (${kv.tr})` : '';
    const gloss = kv.t || kv.gloss || kv.lit || pos[4] || '';
    const gStr = gloss ? ` “${stripWikiMarkup(gloss)}”` : '';
    return [lang, word + tr + gStr].filter(Boolean).join(' ').trim();
  }
  if (['m', 'l', 'mention', 'link', 'cog', 'ncog'].includes(name)) {
    const lang = name === 'cog' ? (LANG_NAMES[pos[0]] || pos[0] || '') : '';
    const word = pos[1] && pos[1] !== '-' ? pos[1] : '';
    const tr = kv.tr ? ` (${kv.tr})` : '';
    const gloss = kv.t || kv.gloss || kv.lit || pos[3] || '';
    const gStr = gloss ? ` “${stripWikiMarkup(gloss)}”` : '';
    return [lang, word + tr + gStr].filter(Boolean).join(' ').trim();
  }
  if (name === 'w') return pos[1] || pos[0] || '';
  if (name === 'gloss' || name === 'q' || name === 'qual') return pos[0] ? `(${pos[0]})` : '';
  if (['compound', 'af', 'affix', 'suf', 'suffix'].includes(name)) {
    const items = pos.slice(1).filter(Boolean).map((w, idx) => {
      const t = kv[`t${idx + 1}`] || kv[`gloss${idx + 1}`];
      return t ? `${w} “${stripWikiMarkup(t)}”` : w;
    });
    return items.join(' + ');
  }
  return '';
}

function summarizeEtymology(rawEtym) {
  let text = rawEtym
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<ref[^>]*>[\s\S]*?<\/ref>/gi, '')
    .replace(/<ref[^>]*\/>/gi, '')
    .replace(/^\*+\s*/gm, '');
  let result = '';
  let i = 0;
  while (i < text.length) {
    const start = text.indexOf('{{', i);
    if (start === -1) { result += text.slice(i); break; }
    result += text.slice(i, start);
    let depth = 0;
    let j = start;
    while (j < text.length) {
      if (text[j] === '{' && text[j + 1] === '{') { depth++; j += 2; continue; }
      if (text[j] === '}' && text[j + 1] === '}') {
        depth--; j += 2;
        if (depth === 0) break;
        continue;
      }
      j++;
    }
    const inner = text.slice(start + 2, j - 2);
    result += renderTemplateForSummary(inner);
    i = j;
  }
  result = stripWikiMarkup(result)
    .replace(/\(\s*\)/g, '')
    .replace(/\.\s*\./g, '.')
    .replace(/\s+([,.;:])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();
  const sentences = result.split(/(?<=[.!?])\s+/).filter(s => s.length > 8 && /^[A-Z]/.test(s));
  let out = sentences[0] || result;
  if (out.length < 80 && sentences[1]) out += ' ' + sentences[1];
  if (out.length > 220) out = out.slice(0, 217).replace(/\s+\S*$/, '') + '…';
  return out;
}

function parseWiktionaryEntry(name, wikitext) {
  const enMatch = wikitext.match(/(?:^|\n)==\s*English\s*==([\s\S]*?)(?=\n==[^=]|$)/);
  if (!enMatch) return null;
  const enSec = enMatch[1];
  if (!/given name/i.test(enSec)) return null;

  const etymBlocks = [];
  const etymRegex = /\n===\s*Etymology(?:\s*\d+)?\s*===([\s\S]*?)(?=\n===\s*Etymology|\n==[^=]|$)/g;
  let m;
  while ((m = etymRegex.exec(enSec)) !== null) etymBlocks.push(m[1]);
  const chosenBlock = etymBlocks.find(b => /given name/i.test(b)) || etymBlocks[0];
  if (!chosenBlock) return null;

  const rawEtym = chosenBlock.split(/\n===/)[0].trim();
  if (!rawEtym) return null;

  const glosses = [];
  const origins = [];
  const templates = extractTemplates(rawEtym);

  for (const tpl of templates) {
    const parts = splitTopLevelPipes(tpl);
    const tname = parts[0].trim().toLowerCase();
    const pos = [];
    const kv = {};
    for (const p of parts.slice(1)) {
      const eq = p.indexOf('=');
      if (eq > 0 && /^[a-z0-9_-]+$/i.test(p.slice(0, eq).trim())) {
        kv[p.slice(0, eq).trim()] = p.slice(eq + 1).trim();
      } else {
        pos.push(p.trim());
      }
    }

    if (['der', 'bor', 'inh', 'lbor', 'ubor'].includes(tname)) {
      const code = pos[1];
      if (code && LANG_NAMES[code]) origins.push(LANG_NAMES[code]);
    } else if (tname === 'etyl' && pos[0] && LANG_NAMES[pos[0]]) {
      origins.push(LANG_NAMES[pos[0]]);
    }

    if (['der', 'bor', 'inh', 'lbor', 'ubor', 'slbor', 'cal'].includes(tname)) {
      const g = kv.t || kv.gloss || kv.lit || pos[4];
      if (g) {
        const cleaned = cleanGlossPhrase(g);
        if (cleaned) glosses.push(cleaned);
      }
    } else if (['m', 'l', 'mention', 'link'].includes(tname)) {
      const g = kv.t || kv.gloss || kv.lit || pos[3];
      if (g) {
        const cleaned = cleanGlossPhrase(g);
        if (cleaned) glosses.push(cleaned);
      } else if (pos[0] === 'en' && pos[1] && /^[a-z]{3,}$/.test(pos[1])) {
        // Explicit lowercase English common noun/word (e.g. grace, hope, lily, jade)
        if (!STOP_GLOSS.has(pos[1])) glosses.push(pos[1]);
      }
    } else if (['compound', 'af', 'affix', 'suf', 'suffix'].includes(tname)) {
      for (let k = 1; k <= 4; k++) {
        const g = kv[`t${k}`] || kv[`gloss${k}`];
        if (g) {
          const cleaned = cleanGlossPhrase(g);
          if (cleaned) glosses.push(cleaned);
        }
      }
    } else if (tname === 'gloss') {
      const cleaned = cleanGlossPhrase(pos[0] || '');
      if (cleaned) glosses.push(cleaned);
    }
  }

  // Match explicit English common-word etymologies like "From the noun [[grace]]" or "From [[lily]]"
  const directNounRe = /(?:from\s+(?:the\s+)?(?:english\s+)?(?:noun|word|adjective|flower|gemstone|virtue|month|season|color|colour|tree|plant|bird|vocabulary word)\s+(?:\[\[([a-z]{3,})\]\]|''([a-z]{3,})''|([a-z]{3,})))/gi;
  let dm;
  while ((dm = directNounRe.exec(rawEtym)) !== null) {
    const w = (dm[1] || dm[2] || dm[3] || '').toLowerCase();
    if (w && !STOP_GLOSS.has(w)) glosses.push(w);
  }
  const simpleWordRe = /^from\s+(?:the\s+)?\[\[([a-z]{3,})\]\](?:\.|,|\s|$)/i;
  const sw = simpleWordRe.exec(rawEtym.replace(/\{\{[^}]*\}\}\s*/g, '').trim());
  if (sw && !STOP_GLOSS.has(sw[1])) glosses.push(sw[1]);

  const meaningQuoteRe = /meaning\s+["“]([^"”]{2,60})["”]/gi;
  let mq;
  while ((mq = meaningQuoteRe.exec(rawEtym)) !== null) {
    const cleaned = cleanGlossPhrase(mq[1]);
    if (cleaned) glosses.push(cleaned);
  }

  const uniqueGlosses = [...new Set(glosses.map(g => g.trim()).filter(Boolean))];
  if (!uniqueGlosses.length) return null;

  const keywords = [...new Set(
    uniqueGlosses
      .join(' ')
      .toLowerCase()
      .replace(/[^a-z\s-]/g, ' ')
      .split(/[\s-]+/)
      .filter(w => w.length >= 3 && !STOP_GLOSS.has(w))
  )];
  if (!keywords.length) return null;

  const summary = summarizeEtymology(rawEtym);
  if (!summary || summary.length < 10) return null;

  // Prefer the deepest non-Middle-English origin when available
  const preferredOrigin = origins.find(o => !['Middle English', 'Anglo-Norman', 'English'].includes(o)) || origins[0] || 'English';

  return {
    origin: preferredOrigin,
    glosses: uniqueGlosses.slice(0, 6),
    keywords: keywords.slice(0, 16),
    etymology: summary,
    sourceUrl: `https://en.wiktionary.org/wiki/${encodeURIComponent(name)}`,
  };
}

function extractZipEntry(zip, targetName) {
  let end = zip.length - 22;
  while (end >= Math.max(0, zip.length - 65557) && zip.readUInt32LE(end) !== 0x06054b50) end--;
  if (end < 0 || zip.readUInt32LE(end) !== 0x06054b50) throw new Error('Invalid ZIP');
  let offset = zip.readUInt32LE(end + 16);
  const count = zip.readUInt16LE(end + 10);
  for (let i = 0; i < count; i++) {
    const method = zip.readUInt16LE(offset + 10);
    const size = zip.readUInt32LE(offset + 20);
    const unpacked = zip.readUInt32LE(offset + 24);
    const length = zip.readUInt16LE(offset + 28);
    const name = zip.toString('utf8', offset + 46, offset + 46 + length);
    if (name === targetName) {
      const local = zip.readUInt32LE(offset + 42);
      const start = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
      const compressed = zip.subarray(start, start + size);
      const data = method === 0 ? compressed : method === 8 ? inflateRawSync(compressed) : null;
      if (!data || data.length !== unpacked) throw new Error('ZIP inflate failed');
      return data.toString('utf8');
    }
    offset += 46 + length + zip.readUInt16LE(offset + 30) + zip.readUInt16LE(offset + 32);
  }
  throw new Error(`Entry ${targetName} not found in ZIP`);
}

async function buildUnihanMap() {
  await mkdir(cacheDir, { recursive: true });
  const zipPath = resolve(cacheDir, 'Unihan.zip');
  let zipBuf;
  if (existsSync(zipPath)) {
    zipBuf = await readFile(zipPath);
  } else {
    const res = await fetch('https://www.unicode.org/Public/UCD/latest/ucd/Unihan.zip', {
      headers: { 'User-Agent': UA },
    });
    if (!res.ok) throw new Error(`Unihan HTTP ${res.status}`);
    zipBuf = Buffer.from(await res.arrayBuffer());
    await writeFile(zipPath, zipBuf);
  }
  const readings = extractZipEntry(zipBuf, 'Unihan_Readings.txt');
  const dictRaw = await readFile(resolve(root, 'src/pinyin-dict.txt'), 'utf8');
  const allowedChars = new Set();
  for (const line of dictRaw.split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    for (const ch of line.slice(idx + 1).trim()) allowedChars.add(ch);
  }

  const map = {};
  for (const line of readings.split(/\r?\n/)) {
    if (!line || line.startsWith('#')) continue;
    const [cp, field, value] = line.split('\t');
    if (field !== 'kDefinition' || !value) continue;
    const code = Number.parseInt(cp.replace(/^U\+/, ''), 16);
    const ch = String.fromCodePoint(code);
    if (!allowedChars.has(ch)) continue;
    const clean = value.replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
    if (!clean) continue;
    map[ch] = clean.length > 120 ? clean.slice(0, 120).replace(/[,;\s]+[^,;\s]*$/, '') : clean;
  }
  return map;
}

const topNames = await collectTopNames(350);
console.log(`Collected ${topNames.length} unique top SSA names (1960-2025)`);

const wiktPages = await fetchWiktionaryPages(topNames.map(n => n.name));
console.log(`Fetched ${wiktPages.size} Wiktionary pages`);

const entries = [];
for (const item of topNames) {
  const wikitext = wiktPages.get(item.name);
  if (!wikitext) continue;
  const parsed = parseWiktionaryEntry(item.name, wikitext);
  if (!parsed) continue;
  entries.push({ name: item.name, genders: item.genders, ...parsed });
}

entries.sort((a, b) => a.name.localeCompare(b.name));
console.log(`Extracted ${entries.length} attributed name meanings from English Wiktionary`);

const unihan = await buildUnihanMap();
console.log(`Extracted ${Object.keys(unihan).length} Chinese character definitions from Unicode Unihan`);

const namePayload = {
  source: {
    name: 'English Wiktionary',
    url: 'https://en.wiktionary.org/',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    generatedAt: new Date().toISOString().slice(0, 10),
  },
  entries,
};

const unihanPayload = {
  source: {
    name: 'Unicode Unihan Database',
    url: 'https://www.unicode.org/charts/unihan.html',
    license: 'Unicode License v3',
    licenseUrl: 'https://www.unicode.org/license.txt',
    generatedAt: new Date().toISOString().slice(0, 10),
  },
  chars: unihan,
};

await writeFile(resolve(dataDir, 'name-meanings.json'), JSON.stringify(namePayload));
await writeFile(resolve(dataDir, 'unihan-meanings.json'), JSON.stringify(unihanPayload));
console.log('Done.');
