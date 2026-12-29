import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
// @ts-ignore plain ESM build script
import { pages, render, sitemap, ORIGIN, YEAR_FROM } from '../scripts/build-pages.mjs';
const meta = { years: [1880, 1952], url: 'https://www.ssa.gov/' };
const row = (name: string, rank: number) => ({ name, gender: 'female', occurrences: 1000 - rank, rank });
const load = (y: number, s: string) => [row(s === 'male' ? 'Adam' : 'Anna', 1), row('Bea', 2), row(`Q${y}`, 3)];
test('generates girls, boys, A–Z, every year and the hub', () => {
  const all = pages(load, meta);
  assert.equal(all.length, 2 + 26 + (1952 - YEAR_FROM + 1) + 1);
  assert.ok(all.some((p: any) => p.path === 'names/year/1950/'));
});
test('pages use only SSA rows and absolute canonical', () => {
  const all = pages(load, meta), p = all.find((x: any) => x.path === 'names/year/1951/');
  const html = render(p, all, meta);
  assert.match(html, /<link rel="canonical" href="https:\/\/lexcao\.io\/English-name-picker\/names\/year\/1951\/">/);
  assert.match(html, /hreflang="zh"/); assert.match(html, /Q1951/); assert.match(html, /href="..\/..\/..\/#\/choose"/);
});
test('sitemap lists the tool root and every page', () => {
  const all = pages(load, meta), xml = sitemap(all);
  assert.equal(xml.match(/<loc>/g)!.length, all.length + 1);
  assert.ok(xml.includes(`<loc>${ORIGIN}</loc>`));
});
test('gender landing pages render the expected metadata from real SSA data', () => {
  const data = new URL('../public/data/', import.meta.url);
  const realMeta = JSON.parse(readFileSync(new URL('meta.json', data), 'utf8'));
  const realLoad = (y: number, s: string) => JSON.parse(readFileSync(new URL(`${y}-${s}.json`, data), 'utf8'));
  const all = pages(realLoad, realMeta);
  for (const expected of [
    { path: 'names/boys/', title: '美国男性名字大全：2025 年最常见的 200 个男生英文名 | 同年名', description: '2025 年美国男婴最常见的 200 个英文名，Liam、Noah、Oliver 居前。按 SSA 出生人数排名，附 2005 年排名对比，挑名字先看真实使用频率。' },
    { path: 'names/girls/', title: '女生英文名大全：最新 SSA 排名前 200，发音、含义与寓意怎么挑 | 同年名', description: '最新 SSA 排名（2025 年数据）前 200 个女生英文名，Olivia、Charlotte、Emma 居前。附出生人数和 2005 年排名对比。挑女生英文名时，除了看排名，也可以结合发音、含义和寓意来选。' },
  ]) {
    const page = all.find((p: any) => p.path === expected.path);
    assert.ok(page);
    assert.equal(page.title, expected.title);
    assert.equal(page.description, expected.description);
    const html = render(page, all, realMeta);
    assert.ok(html.includes(`<title>${expected.title}</title>`));
    assert.ok(html.includes(`<meta name="description" content="${expected.description}">`));
    assert.ok(html.includes(`<meta property="og:title" content="${expected.title}">`));
    assert.ok(html.includes(`<meta property="og:description" content="${expected.description}">`));
  }
});
