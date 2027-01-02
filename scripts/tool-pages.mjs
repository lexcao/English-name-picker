import { readFileSync } from 'node:fs';
import { setDictionary } from '../src/phonetic.ts';
import { assignBatch, parseRoster } from '../src/batch-assign.ts';
import { buildUnisexList } from '../src/unisex.ts';
import { assessPronunciation } from '../src/pronunciation.ts';
import { analyzeAudit, generationGap } from '../src/audit.ts';
import { lookupSpellingVariants, lookupPitfalls } from '../src/audit-notes.ts';
import { recommendSiblings } from '../src/sibling.ts';

const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt = n => n.toLocaleString('en-US');
const table = (heads, rows, cls = '') => `<div class="table-scroll"><table${cls ? ` class="${cls}"` : ''}><thead><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${row.map((cell, i) => `<td${(cls === 'sib' ? i === 0 : i === 1) ? ' class="nm"' : ''}>${cls === 'sib' && i === 3 ? String(cell) : esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const gapLabels = {same:'同代自然', 'slightly-older':'名字略偏复古', 'slightly-younger':'名字略偏年轻', older:'名字明显偏早一代，听起来偏年长', younger:'名字明显偏晚一代，听起来偏年轻'};
export function toolPages({ male, female, trends, last }) {
  const audits = ['Ashley','Caitlyn','Candy','Olivia'].map(name => {
    const a = analyzeAudit(name, trends), st = a.primaryGender ? a[a.primaryGender] : a.combined;
    const variants = lookupSpellingVariants(name, trends), pitfalls = lookupPitfalls(name);
    return `<section><h2>${name}</h2><p>主性别：${a.primaryGender === 'male' ? '男性' : a.primaryGender === 'female' ? '女性' : '未收录'}；峰值：${st.peakYear ?? '未收录'} 年，第 ${st.peakRank ?? '—'} 名；加权流行中心年：${st.centerYear ?? '未收录'}。假设 1998 年出生：${st.centerYear === null ? '数据不足' : gapLabels[generationGap(1998, st.centerYear).level]}。</p><p>同音异拼：${variants ? variants.variants.map(esc).join('、') : '未收录相关变体'}。常见避雷联想：${pitfalls.length ? pitfalls.map(p => esc(p.zh).replace(/。$/, '')).join('；') : '未收录相关提示'}。</p></section>`;
  }).join('');
  setDictionary(readFileSync(new URL('../src/pinyin-dict.txt', import.meta.url), 'utf8'));
  const roster = parseRoster('林晨 男\n周明 女 Emma\n陈思 中性\n林晨 男\n王雨 女\n李娜 女\n学生 7 男\n学生 8 中性').members;
  const example = assignBatch(roster, {male, female, unisex: buildUnisexList(male, female)}, {defaultGender:'male', easy:true, popularity:'all'});
  const unisex = buildUnisexList(male, female).slice(0,20);
  const easy = rows => rows.filter(r => assessPronunciation(r.name).level === 'easy').slice(0,20);
  const tricky = [...male.slice(0,100), ...female.slice(0,100)].filter(r => assessPronunciation(r.name).level !== 'easy').slice(0,10);
  const sibling = (name, rows) => table(['名字','榜单排名','出生人数','推荐理由'], recommendSiblings(name, rows, trends).results.slice(0,5).map(({entry, reasons}) => [entry.name, entry.rank, fmt(entry.occurrences), reasons.map(r => `<span class="rs">${esc(r)}</span>`).join('<span class="sep"> · </span>')]), 'sib');
  return [
    {path:'audit/', title:'英文名体检：年代、拼写与避雷 | 同年名', description:'用美国名字历史数据查看英文名的年代画像、拼写变体与常见联想，并预览中文姓氏和职场场景。', h1:'英文名体检 · English name audit', intro:'英文名是不是老气？从真实历史榜单了解名字的年代与使用背景。<span lang="en">Explore a name’s historical era, spelling variants and associations.</span>', body:`<p>体检包括四个维度：年代画像与出生年代差、同音异拼变体、常见避雷联想、中文姓氏与职场预览。年代中心按历年上榜排名加权估算，主性别按采样排名权重判断，并非出生人数统计。中心年会把历年上榜的年份一起加权，像 Olivia 这样早年与近年都常用的名字，中心年会明显早于近年的峰值，所以代差结论要和峰值年份一起看。</p>${audits}<p>试试示例：<a href="../#/audit?name=Ashley&amp;year=1998">Ashley</a> · <a href="../#/audit?name=Caitlyn">Caitlyn</a> · <a href="../#/audit?name=Candy&amp;year=1998">Candy</a></p>`, cta:'../#/audit', ctaText:'开始英文名体检'},
    {path:'unisex/', title:'中性英文名与男女比例 | 同年名', description:'根据美国 SSA 出生人数浏览中性英文名，查看男女比例及各自榜单排名。', h1:'中性英文名与男女比例 · Unisex names', intro:`${last} 年美国出生数据中的中性名，按男女共同使用的程度排序。<span lang="en">Unisex names and gender shares from ${last} U.S. birth data.</span>`, body:`<p>男女均进入当年 SSA 前 1,000 名，较少一方占比至少 15%；按 2 × min(男, 女) 排序。比例按人数四舍五入。</p>${table(['序号','名字','合计人数','男女比例','男生 / 女生排名'], unisex.map(r => [r.rank,r.name,fmt(r.occurrences),`男 ${r.malePct}% · 女 ${r.femalePct}%`,`男 ${r.maleRank} · 女 ${r.femaleRank}`]), 'uni')}`, cta:'../#/browser?gender=unisex', ctaText:'浏览中性英文名'},
    {path:'easy-pronunciation/', title:'中文好读英文名：按发音筛选 | 同年名', description:'从美国名字榜单中筛选中文使用者较易读的英文名，并了解可能拗口的发音特征。', h1:'中文好读英文名 · Easy-to-say names', intro:`从 ${last} 年榜单中按拼写发音规则筛选。<span lang="en">Explore names classified as easy to say for Chinese speakers.</span>`, body:`<p>规则根据拼写识别 th、r/l 组合、辅音连缀及音节长度等可能的难点；这是启发式判断，并非每个人的发音体验都相同。</p><div class="cols"><section><h2>男生</h2>${table(['排名','名字'],easy(male).map(r => [r.rank,r.name]))}</section><section><h2>女生</h2>${table(['排名','名字'],easy(female).map(r => [r.rank,r.name]))}</section></div><h2>前 100 名中的发音难点示例</h2>${table(['性别与排名','名字','原因'],tricky.map(r => [`${r.gender === 'male' ? '男' : '女'} ${r.rank}`,r.name,assessPronunciation(r.name).reasons.map(x => x.zh).join(' · ')]))}`, cta:'../#/browser?easy=1', ctaText:'浏览中文好读名'},
    {path:'sibling/', title:'兄弟姐妹英文名搭配 | 同年名', description:'结合尾音、首字母、音节和年代气质，为兄弟姐妹寻找协调的英文名。', h1:'兄弟姐妹英文名搭配 · Sibling names', intro:'结合读音和年代气质寻找搭配。<span lang="en">Find sibling names with complementary sounds and similar eras.</span>', body:`<p>搭配考虑四条原则：尾音错开、首字母错开、音节协调（相差不超过 1）、年代气质接近（加权中心年相差不超过 12 年）。默认排除同名、拼写变体，以及尾音或首字母相同的名字；音节和年代用于排序与提示，并非硬性筛选。</p><h2>以 Aiden 为参照 · ${last} 男生榜</h2>${sibling('Aiden',male)}<h2>以 Olivia 为参照 · ${last} 女生榜</h2>${sibling('Olivia',female)}`, cta:'../#/browser?mode=sibling', ctaText:'寻找兄弟姐妹名搭配'},
    {path:'class-names/', title:'班级英文名批量分配 | 同年名', description:'为班级和团队批量分配互不冲突的英文名，支持已有名字、发音和流行度筛选。', h1:'班级英文名批量分配 · Class and team names', intro:'为班级和团队分配互不冲突的英文名。<span lang="en">Assign distinct English names to your class or team.</span>', body:`<p>按读音和 SSA 排名选择，避开同名、拼写变体和共用昵称。名单在浏览器内处理。</p><p lang="en">Match sounds and SSA ranks while avoiding duplicate names, spelling variants and shared nicknames. Your roster is processed in your browser.</p><h2>示例 · Example</h2><p>以下虚拟班级使用 ${last} 年 SSA 数据和分配引擎生成；全班无重名、无拼写变体、无共用昵称。</p>${table(['原名','性别','分配的英文名','SSA 排名'], example.map(r=>[r.name,({male:'男',female:'女',unisex:'中性'})[r.gender],r.assigned ?? '候选不足',r.rank ?? '—']))}`, cta:'../#/batch', ctaText:'开始批量分配'}
  ];
}
