import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildPages } from '../scripts/build-pages.mjs';
import { buildUnisexList } from '../src/unisex.ts';
import { parseBrowserHash } from '../src/browser-hash.ts';

const origin = 'https://lexcao.io/English-name-picker/';
test('tool pages are generated from data alongside the existing sitemap and SEO baseline', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'seo-pages-'));
  try {
    await buildPages(dir);
    const routes = ['audit', 'unisex', 'easy-pronunciation', 'sibling'];
    const ctas = ['../#/audit', '../#/browser?gender=unisex', '../#/browser?easy=1', '../#/browser?mode=sibling'];
    for (const [i, route] of routes.entries()) {
      const html = await readFile(join(dir, route, 'index.html'), 'utf8');
      assert.match(html, /<title>[^<]+<\/title>/);
      assert.match(html, /<meta name="description" content="[^"]+">/);
      assert.ok(html.includes(`<link rel="canonical" href="${origin}${route}/">`));
      assert.ok(html.includes('application/ld+json'));
      assert.ok(html.includes(`href="${ctas[i]}"`));
    }
    const sitemap = await readFile(join(dir, 'sitemap.xml'), 'utf8');
    for (const route of [...routes, 'names/boys', 'names/girls', 'names/year/1950']) assert.ok(sitemap.includes(`<loc>${origin}${route}/</loc>`));
    assert.equal((sitemap.match(/<loc>/g) ?? []).length, 110);
    const boys = await readFile(join(dir, 'names/boys/index.html'), 'utf8');
    assert.ok(boys.includes('<title>美国男性名字大全：2025 年最常见的 200 个男生英文名 | 同年名</title>'));
    assert.ok(boys.includes('<meta name="description" content="2025 年美国男婴最常见的 200 个英文名，Liam、Noah、Oliver 居前。按 SSA 出生人数排名，附 2005 年排名对比，挑名字先看真实使用频率。">'));
    const male = JSON.parse(await readFile('public/data/2025-male.json', 'utf8'));
    const female = JSON.parse(await readFile('public/data/2025-female.json', 'utf8'));
    const first = buildUnisexList(male, female)[0];
    const html = await readFile(join(dir, 'unisex/index.html'), 'utf8');
    assert.ok(html.includes(`<tr><td>1</td><td class="nm">${first.name}</td><td>${first.occurrences.toLocaleString('en-US')}</td>`));
  } finally { await rm(dir, {recursive:true, force:true}); }
});
test('browser hash parameters are parsed only for browser', () => {
  assert.deepEqual(parseBrowserHash('#/browser?gender=unisex&easy=1&mode=sibling'), {isBrowser:true, unisex:true, easy:true, sibling:true});
  assert.deepEqual(parseBrowserHash('#/browser'), {isBrowser:true, unisex:false, easy:false, sibling:false});
  assert.deepEqual(parseBrowserHash('#/audit?easy=1'), {isBrowser:false, unisex:false, easy:false, sibling:false});
});
