import { pronunciationLine } from './pronunciation';
import { resolveGenderSplit, renderGenderSplit, type Row } from './unisex';
import {
  COMPARE_PRESETS,
  MAX_COMPARE,
  MIN_COMPARE,
  getRankAtYear,
  rankToNormalizedY,
  splitTrendSegments,
  type CompareGender,
  type EraTagId,
  type NameTrendAnalysis,
  type TrendDataset,
} from './compare';

export type Locale = 'en' | 'zh';

export const compareMessages = {
  zh: {
    nav: '同屏对比',
    eyebrow: 'SSA 历年档案 · 1880–2025',
    title: '候选名同屏对比',
    subtitle: '把心仪的 2–6 个候选名放在同一条时间轴上，看清它们在 146 年里的热度起伏与年代气质。',
    birthYear: '参考出生年份',
    category: '数据口径',
    auto: '自动匹配',
    male: '男性',
    female: '女性',
    shareBtn: '复制对比链接',
    shareCopied: '已复制链接',
    shareHint: '分享链接会保留当前候选名与年份，不会覆盖对方原有收藏。',
    sharedTitle: '正在查看分享的对比名单',
    sharedDesc: (n: number) =>
      n > 0
        ? `你本地保存的 ${n} 个候选名未被改动，可以放心查看或按需加入。`
        : '你可以直接试听、查看趋势，或把喜欢的名字加入自己的候选名单。',
    importShared: '加入我的候选名单',
    importedShared: '已加入候选名单',
    exitShared: '查看我的收藏对比',
    activeNames: '当前对比',
    ofMax: (n: number) => `${n} / ${MAX_COMPARE} 个候选名`,
    fromShortlist: '从你的收藏夹切换',
    addPlaceholder: '输入英文名添加，如 Henry',
    addBtn: '添加',
    maxReached: '最多同屏对比 6 个名字',
    notFound: '未在 SSA 历年榜单中找到该名字，请检查拼写。',
    alreadyAdded: '该名字已在对比名单中。',
    presetsLabel: '快速试看示例组合',
    presetNames: {
      'classic-boys': '经典男名 · Oliver / Liam / Noah',
      'classic-girls': '经典女名 · Emma / Charlotte / Sophia',
      eras: '跨年代对照 · Mary / Jennifer / Olivia / Liam',
    } as Record<string, string>,
    needMoreTitle: '至少选择 2 个候选名，开启同屏对比',
    needMoreDesc: '你可以从收藏夹或上方添加名字，也可以直接点击下方示例组合体验年代曲线。',
    goBrowse: '去浏览名字',
    goChoose: '去挑选名字',
    chartTitle: '年代排名趋势曲线',
    chartSub: '纵轴越靠上代表 SSA 排名越高（对数刻度，#1 为当年最热门）',
    chartHint: '点击或悬停曲线年份可查看各名字当年排名；点击图例可聚焦单条曲线。',
    inspectYear: (y: number) => `${y} 年排名`,
    outsideTop: '前1000外',
    birthYearCol: (y: number) => `${y} 出生年`,
    birthsUnit: '人',
    peakCol: '历史峰值',
    spanCol: '上榜跨度',
    noData: '无前1000记录',
    hearIt: '听发音',
    checkHandle: '查社交账号',
    saveShortlist: '加入收藏',
    savedShortlist: '已在收藏',
    loading: '正在加载 SSA 历年趋势数据…',
    error: '历年趋势数据加载失败，请重试。',
    retry: '重试',
    shortlistCompare: (n: number) => `同屏对比 (${n}) →`,
    shortlistOneHint: '再收藏 1 个名字即可对比',
    shortlistTrySample: '体验示例对比 →',
    eraTags: {
      timeless: { label: '经典常青', desc: '跨越百年仍稳居热门，几乎没有时代违和感。' },
      vintage: { label: '时代复古', desc: '高光集中在 20 世纪上半叶，自带复古韵味。' },
      rising: { label: '近年走热', desc: '近二十年明显攀升，属于当下高频流行面孔。' },
      'era-peak': { label: '黄金年代', desc: '在特定年代达到巅峰，带有鲜明的世代印记。' },
      rare: { label: '小众罕见', desc: '在 SSA 前 1000 榜单中出现较少，辨识度高。' },
    } as Record<EraTagId, { label: string; desc: string }>,
  },
  en: {
    nav: 'Compare',
    eyebrow: 'SSA ARCHIVE · 1880–2025',
    title: 'Compare shortlisted names',
    subtitle: 'Put 2–6 candidate names on one timeline to see how their popularity rose, peaked, or endured across 146 years.',
    birthYear: 'Birth year',
    category: 'Category',
    auto: 'Auto',
    male: 'Male',
    female: 'Female',
    shareBtn: 'Copy share link',
    shareCopied: 'Link copied',
    shareHint: 'The link preserves these names and birth year without overwriting anyone’s shortlist.',
    sharedTitle: 'Viewing a shared comparison',
    sharedDesc: (n: number) =>
      n > 0
        ? `Your own shortlist (${n} saved) is untouched. Save any name below or switch back anytime.`
        : 'Listen, inspect the era curves, or save any name you like to your own shortlist.',
    importShared: 'Add all to my shortlist',
    importedShared: 'Added to shortlist',
    exitShared: 'View my shortlist',
    activeNames: 'Comparing',
    ofMax: (n: number) => `${n} of ${MAX_COMPARE} names`,
    fromShortlist: 'Toggle from your shortlist',
    addPlaceholder: 'Add a name, e.g. Henry',
    addBtn: 'Add',
    maxReached: 'Compare up to 6 names at once',
    notFound: 'That name was not found in the SSA top-1000 archive.',
    alreadyAdded: 'That name is already in the comparison.',
    presetsLabel: 'Try a sample group',
    presetNames: {
      'classic-boys': 'Modern boys · Oliver / Liam / Noah',
      'classic-girls': 'Classic girls · Emma / Charlotte / Sophia',
      eras: 'Across eras · Mary / Jennifer / Olivia / Liam',
    } as Record<string, string>,
    needMoreTitle: 'Pick at least 2 names to compare side by side',
    needMoreDesc: 'Add names above, pick from your shortlist, or load a sample group to explore the trend curves.',
    goBrowse: 'Browse names',
    goChoose: 'Pick a name',
    chartTitle: 'Popularity across the decades',
    chartSub: 'Higher means more popular (log rank scale, #1 is the top SSA name that year)',
    chartHint: 'Hover or tap any year on the chart to inspect ranks; click a legend pill to spotlight one curve.',
    inspectYear: (y: number) => `Rank in ${y}`,
    outsideTop: 'Outside top 1000',
    birthYearCol: (y: number) => `In ${y}`,
    birthsUnit: 'births',
    peakCol: 'All-time peak',
    spanCol: 'Chart span',
    noData: 'Not in top 1000',
    hearIt: 'Hear it',
    checkHandle: 'Check handle',
    saveShortlist: 'Save',
    savedShortlist: 'Saved',
    loading: 'Loading historical SSA trend data…',
    error: 'Could not load historical trend data. Please try again.',
    retry: 'Try again',
    shortlistCompare: (n: number) => `Compare (${n}) →`,
    shortlistOneHint: 'Save 1 more name to compare',
    shortlistTrySample: 'Try sample comparison →',
    eraTags: {
      timeless: { label: 'Timeless', desc: 'Consistently popular across more than a century.' },
      vintage: { label: 'Vintage', desc: 'Peaked in the early-to-mid 20th century with classic character.' },
      rising: { label: 'Rising', desc: 'Surged in recent decades and feels distinctly modern.' },
      'era-peak': { label: 'Era Peak', desc: 'Defined a specific generation with a clear mid-to-late century wave.' },
      rare: { label: 'Rare', desc: 'Seldom appears in the SSA top 1,000 — uncommon and distinctive.' },
    } as Record<EraTagId, { label: string; desc: string }>,
  },
};

const esc = (s: string) =>
  s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

export interface CompareViewState {
  locale: Locale;
  similarLink?: string;
  birth?: { male: Row[]; female: Row[] } | null;
  year: number;
  yearRange: [number, number];
  compareGender: CompareGender;
  activeNames: string[];
  analyses: NameTrendAnalysis[];
  shortlistNames: string[];
  savedSet: Set<string>;
  isShared: boolean;
  sharedImported: boolean;
  shareCopied: boolean;
  addError: string;
  focusedName: string | null;
  inspectYear: number;
  loading: boolean;
  failed: boolean;
  dataset: TrendDataset | null;
  speechSupported: boolean;
  speechHtml: string;
  surnameHtml: string;
  pairingHtml: (name: string) => string;
  extrasHtml: (name: string) => string;
}

function renderTrendChart(state: CompareViewState): string {
  const c = compareMessages[state.locale];
  const { analyses, year, yearRange, focusedName, inspectYear, dataset } = state;
  const [minY, maxY] = yearRange;

  const W = 760;
  const H = 340;
  const padL = 56;
  const padR = 24;
  const padT = 34;
  const padB = 40;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const xOf = (y: number) => padL + ((y - minY) / Math.max(1, maxY - minY)) * plotW;
  const yOf = (rank: number) => padT + rankToNormalizedY(rank) * plotH;

  const yTicks = [1, 10, 50, 200, 500, 1000];
  const xTicks: number[] = [];
  for (let y = Math.ceil(minY / 20) * 20; y <= maxY; y += 20) xTicks.push(y);
  if (maxY - (xTicks.at(-1) ?? 0) >= 8) xTicks.push(maxY);

  const sampleYears = dataset ? [...new Set([...dataset.years, year])].sort((a, b) => a - b) : [year];
  const refX = xOf(year);
  const inspX = xOf(inspectYear);

  const gridLines = yTicks
    .map(r => {
      const y = yOf(r).toFixed(1);
      return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" class="chart-grid" /><text x="${padL - 8}" y="${(Number(y) + 4).toFixed(1)}" text-anchor="end" class="chart-axis-label">#${r}</text>`;
    })
    .join('');

  const xLabels = xTicks
    .map(y => {
      const x = xOf(y).toFixed(1);
      return `<text x="${x}" y="${H - 12}" text-anchor="middle" class="chart-axis-label">${y}</text>`;
    })
    .join('');

  const curves = analyses
    .map(item => {
      const dimmed = focusedName && focusedName !== item.name;
      const segments = splitTrendSegments(item.points, 15);
      const paths = segments
        .map(seg => {
          if (seg.length === 1) {
            const cx = xOf(seg[0].year).toFixed(1);
            const cy = yOf(seg[0].rank).toFixed(1);
            return `<circle cx="${cx}" cy="${cy}" r="3.5" fill="${item.color}" />`;
          }
          const d = seg
            .map((pt, i) => `${i === 0 ? 'M' : 'L'}${xOf(pt.year).toFixed(1)},${yOf(pt.rank).toFixed(1)}`)
            .join(' ');
          return `<path d="${d}" fill="none" stroke="${item.color}" stroke-width="${focusedName === item.name ? 3.2 : 2.3}" stroke-linecap="round" stroke-linejoin="round" class="compare-curve" data-curve="${esc(item.name)}" />`;
        })
        .join('');

      const birthRank = getRankAtYear(item.points, year);
      const birthDot = birthRank
        ? `<circle cx="${refX.toFixed(1)}" cy="${yOf(birthRank).toFixed(1)}" r="4.5" fill="var(--panel)" stroke="${item.color}" stroke-width="2.5" />`
        : '';

      const inspRank = inspectYear !== year ? getRankAtYear(item.points, inspectYear) : null;
      const inspDot = inspRank
        ? `<circle cx="${inspX.toFixed(1)}" cy="${yOf(inspRank).toFixed(1)}" r="4" fill="${item.color}" stroke="var(--panel)" stroke-width="1.5" />`
        : '';

      return `<g class="compare-series${dimmed ? ' is-dimmed' : ''}" data-series="${esc(item.name)}">${paths}${birthDot}${inspDot}</g>`;
    })
    .join('');

  const hitBands = sampleYears
    .map((sy, idx) => {
      const prev = idx > 0 ? (xOf(sampleYears[idx - 1]) + xOf(sy)) / 2 : padL;
      const next = idx < sampleYears.length - 1 ? (xOf(sy) + xOf(sampleYears[idx + 1])) / 2 : W - padR;
      return `<rect x="${prev.toFixed(1)}" y="${padT}" width="${Math.max(4, next - prev).toFixed(1)}" height="${plotH}" fill="transparent" class="compare-hit" data-inspect-year="${sy}" tabindex="0" role="button" aria-label="${c.inspectYear(sy)}" />`;
    })
    .join('');

  const inspectChips = analyses
    .map(item => {
      const r = getRankAtYear(item.points, inspectYear);
      return `<span class="inspect-chip"><i style="background:${item.color}"></i><strong>${esc(item.name)}</strong><span>${r ? '#' + r : c.outsideTop}</span></span>`;
    })
    .join('');

  const legend = analyses
    .map(item => {
      const active = focusedName === item.name;
      return `<button type="button" class="compare-legend-item${active ? ' is-active' : ''}" data-focus-name="${esc(item.name)}" aria-pressed="${active}"><i style="background:${item.color}"></i><span>${esc(item.name)}</span><small>${item.peakRank ? '#' + item.peakRank : '—'}</small></button>`;
    })
    .join('');

  return `<section class="panel compare-chart-panel" aria-labelledby="compare-chart-title">
    <div class="compare-chart-head">
      <div>
        <h2 id="compare-chart-title">${c.chartTitle}</h2>
        <p class="muted">${c.chartSub}</p>
      </div>
      <div class="compare-inspect-bar" aria-live="polite">
        <span class="inspect-year-pill">${c.inspectYear(inspectYear)}</span>
        <div class="inspect-chips">${inspectChips}</div>
      </div>
    </div>
    <div class="compare-svg-wrap">
      <svg class="compare-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${c.chartTitle}">
        ${gridLines}
        ${xLabels}
        ${inspectYear !== year ? `<line x1="${inspX.toFixed(1)}" y1="${padT}" x2="${inspX.toFixed(1)}" y2="${H - padB}" class="chart-inspect-line" />` : ''}
        <line x1="${refX.toFixed(1)}" y1="${padT - 4}" x2="${refX.toFixed(1)}" y2="${H - padB}" class="chart-ref-line" />
        <g transform="translate(${Math.min(W - padR - 24, Math.max(padL + 24, refX)).toFixed(1)}, ${padT - 16})">
          <rect x="-24" y="-11" width="48" height="20" rx="4" class="chart-ref-badge" />
          <text x="0" y="3" text-anchor="middle" class="chart-ref-text">${year}</text>
        </g>
        ${curves}
        ${hitBands}
      </svg>
    </div>
    <div class="compare-chart-foot">
      <div class="compare-legend" role="group" aria-label="${c.activeNames}">${legend}</div>
      <p class="compare-chart-hint">${c.chartHint}</p>
    </div>
  </section>`;
}

function renderCards(state: CompareViewState): string {
  const c = compareMessages[state.locale];
  const genderLabel = (g: 'male' | 'female') => (g === 'male' ? c.male : c.female);

  return `<section class="compare-cards" aria-label="${c.activeNames}">
    ${state.analyses
      .map(item => {
        const tag = c.eraTags[item.eraTag];
        const isSaved = state.savedSet.has(item.name);
        const birthText = item.birthYearRank ? `#${item.birthYearRank}` : c.outsideTop;
        const birthSub = item.birthYearBirths
          ? `${item.birthYearBirths.toLocaleString(state.locale)} ${c.birthsUnit}`
          : '';
        const peakText = item.peakRank && item.peakYear ? `#${item.peakRank}` : '—';
        const peakSub = item.peakYear ? String(item.peakYear) : c.noData;
        const spanText = item.firstYear && item.lastYear ? `${item.firstYear}–${item.lastYear}` : '—';

        return `<article class="compare-card" style="--series-color:${item.color}">
          <div class="compare-card-top">
            <div>
              <h3>${esc(item.name)}</h3>
              <span class="compare-gender-tag">${genderLabel(item.gender)}</span>
            </div>
            <span class="era-tag era-${item.eraTag}">${tag.label}</span>
          </div>
          ${state.pairingHtml(item.name)}
          ${state.extrasHtml(item.name)}
          <p class="compare-era-desc">${tag.desc}</p>
          ${renderGenderSplit(resolveGenderSplit({name:item.name, year:state.year, birth:state.birth, dataset:state.dataset}), state.locale)}
          <p class="pronunciation-line"><span class="muted">${state.locale === 'zh' ? '中文发音友好度' : 'Pronunciation for Chinese speakers'}</span> ${pronunciationLine(item.name, state.locale).replace(/^(中文发音 · |For Chinese speakers · )/, '')}</p>
          <dl class="compare-stats">
            <div>
              <dt>${c.birthYearCol(state.year)}</dt>
              <dd><strong>${birthText}</strong>${birthSub ? `<small>${birthSub}</small>` : ''}</dd>
            </div>
            <div>
              <dt>${c.peakCol}</dt>
              <dd><strong>${peakText}</strong><small>${peakSub}</small></dd>
            </div>
            <div>
              <dt>${c.spanCol}</dt>
              <dd><strong>${spanText}</strong></dd>
            </div>
          </dl>
          <div class="compare-card-actions">
            <button type="button" data-speak="${esc(item.name)}" data-speak-surname ${!state.speechSupported ? 'disabled' : ''}>♪ ${c.hearIt}</button>
            <button type="button" class="speak-slow" data-speak="${esc(item.name)}" data-speak-surname data-speak-slow ${!state.speechSupported ? 'disabled' : ''}>${state.locale === 'zh' ? '慢速' : 'Slow'}</button>
            <button type="button" data-handle="${esc(item.name)}">↗ ${c.checkHandle}</button>
            <button type="button" class="compare-save-btn${isSaved ? ' is-saved' : ''}" data-compare-save="${esc(item.name)}" data-gender="${item.gender}" aria-pressed="${isSaved}">${isSaved ? '✓ ' + c.savedShortlist : '+ ' + c.saveShortlist}</button>
          </div>
        </article>`;
      })
      .join('')}
  </section>`;
}

export function renderComparePage(state: CompareViewState): string {
  const c = compareMessages[state.locale];
  const canCompare = state.activeNames.length >= MIN_COMPARE;
  const atMax = state.activeNames.length >= MAX_COMPARE;

  const sharedBanner = state.isShared
    ? `<aside class="compare-shared-banner" role="status">
        <div>
          <strong>${c.sharedTitle}</strong>
          <p>${c.sharedDesc(state.shortlistNames.length)}</p>
        </div>
        <div class="compare-shared-actions">
          <button type="button" id="compare-import-shared" class="primary">${state.sharedImported ? '✓ ' + c.importedShared : '+ ' + c.importShared}</button>
          <button type="button" id="compare-exit-shared">${c.exitShared}</button>
        </div>
      </aside>`
    : '';

  const activeChips = state.analyses.length
    ? state.analyses
        .map(
          item =>
            `<span class="compare-chip"><i style="background:${item.color}"></i><span>${esc(item.name)}</span><button type="button" data-compare-remove="${esc(item.name)}" aria-label="${esc(item.name)} ×">×</button></span>`
        )
        .join('')
    : state.activeNames
        .map(
          name =>
            `<span class="compare-chip"><span>${esc(name)}</span><button type="button" data-compare-remove="${esc(name)}" aria-label="${esc(name)} ×">×</button></span>`
        )
        .join('');

  const activeSetLower = new Set(state.activeNames.map(n => n.toLowerCase()));
  const extraShortlist = !state.isShared
    ? state.shortlistNames.filter(n => !activeSetLower.has(n.toLowerCase()))
    : [];

  const shortlistPicker = extraShortlist.length
    ? `<div class="compare-shortlist-extra"><span>${c.fromShortlist}</span><div>${extraShortlist
        .map(n => `<button type="button" data-compare-add="${esc(n)}" ${atMax ? 'disabled' : ''}>+ ${esc(n)}</button>`)
        .join('')}</div></div>`
    : '';

  const presetsHtml = `<div class="compare-presets"><span>${c.presetsLabel}</span><div>${COMPARE_PRESETS.map(
    p => `<button type="button" data-compare-preset="${p.names.join(',')}">${esc(c.presetNames[p.id])}</button>`
  ).join('')}</div></div>`;

  const body = state.loading
    ? `<p role="status" class="status">${c.loading}</p>`
    : state.failed
      ? `<p role="alert" class="status">${c.error}</p><button type="button" id="compare-retry">${c.retry}</button>`
      : canCompare
        ? `${renderTrendChart(state)}${renderCards(state)}`
        : `<section class="panel compare-empty">
            <h2>${c.needMoreTitle}</h2>
            <p class="muted">${c.needMoreDesc}</p>
            ${presetsHtml}
            <div class="compare-empty-links">
              <a class="primary" href="#/choose">${c.goChoose} ↗</a>
              <a href="#/browser">${c.goBrowse}</a>
            </div>
          </section>`;

  return `<section class="compare-page">
    <div class="page-title">
      <div>
        <p class="eyebrow">${c.eyebrow}</p>
        <h1>${c.title}</h1>
      </div>
      <div class="compare-head-actions">
        <button type="button" id="compare-share" class="primary" ${!canCompare ? 'disabled' : ''}>${state.shareCopied ? '✓ ' + c.shareCopied : '↗ ' + c.shareBtn}</button>
      </div>
    </div>
    <p class="muted guidance">${c.subtitle}</p>
    ${sharedBanner}
    <section class="panel compare-controls-panel">
      ${state.surnameHtml}
      <div class="compare-controls">
        <label class="compare-year-field">
          <span>${c.birthYear}</span>
          <input id="compare-year" type="number" min="${state.yearRange[0]}" max="${state.yearRange[1]}" step="1" value="${state.year}" list="compare-years">
          <datalist id="compare-years">${Array.from({ length: state.yearRange[1] - state.yearRange[0] + 1 }, (_, i) => `<option value="${state.yearRange[1] - i}"></option>`).join('')}</datalist>
        </label>
        <fieldset class="compare-gender-field">
          <legend>${c.category}</legend>
          <div class="segmented">
            ${(['auto', 'male', 'female'] as const)
              .map(
                g =>
                  `<label><input type="radio" name="compare-gender" value="${g}" ${state.compareGender === g ? 'checked' : ''}><span>${c[g]}</span></label>`
              )
              .join('')}
          </div>
        </fieldset>
        ${state.speechHtml}
      </div>
      <div class="compare-selector">
        <div class="compare-selector-head">
          <span>${c.activeNames}</span>
          <small>${c.ofMax(state.activeNames.length)}</small>
        </div>
        <div class="compare-chips">${activeChips}</div>
        ${state.similarLink ?? ''}
        <form id="compare-add-form" class="compare-add-form">
          <input id="compare-add-input" type="text" maxlength="30" autocomplete="off" placeholder="${atMax ? c.maxReached : c.addPlaceholder}" ${atMax ? 'disabled' : ''}>
          <button type="submit" ${atMax ? 'disabled' : ''}>+ ${c.addBtn}</button>
        </form>
        ${state.addError ? `<p class="compare-error" role="alert">${esc(state.addError)}</p>` : ''}
        ${shortlistPicker}
        ${canCompare ? presetsHtml : ''}
      </div>
    </section>
    ${body}
  </section>`;
}
