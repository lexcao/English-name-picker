import {
  originLabel,
  type MeaningMatch,
  type MeaningSourceInfo,
  type ParsedMeaningQuery,
} from './meaning.ts';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

export type BrowseRecommendMode = 'phonetic' | 'meaning' | 'sibling';

export const meaningText = {
  zh: {
    tabPhonetic: '按中文读音',
    tabMeaning: '按中文寓意',
    title: '按中文名寓意找英文名',
    help: '输入中文名或寓意关键词（如「浩然」「明轩」「光明」「智慧」），基于 English Wiktionary 词源与 Unicode Unihan 汉字释义匹配，不编造含义。',
    placeholder: '例如 浩然、明轩、清雅 或 光明、智慧',
    clear: '清空',
    examples: '试一试',
    sorted: '按寓意相关度排序',
    loading: '正在加载词源与汉字释义数据…',
    loadError: '词源数据加载失败，请重试。',
    retry: '重试',
    invalid: '请输入中文名、寓意关键词或英文词（1–30 字）。',
    noEvidence: '没有可靠寓意：输入里没有可查证的含义（例如汉字只注明用于人名，或英文不是已知寓意词），因此不推荐英文名。',
    noMeaning: '没有可靠寓意，未用来匹配：',
    noMatch: '当前词源库未收录与该字/词直接对应的英文名。为避免编造寓意，不强行推荐；可尝试常见寓意词（如光明、智慧、勇敢、优雅、和平）。',
    parsedChars: '汉字释义（Unihan）',
    parsedThemes: '命中寓意',
    unknown: '未查到释义的字已略过：',
    offYear: '非当年 Top 1000 · 词源库收录',
    etymologyLabel: '词源原文',
    sourceLink: 'English Wiktionary (CC BY-SA 4.0)',
    attribution: '含义数据出处：英文名词源来自 English Wiktionary（CC BY-SA 4.0），汉字释义来自 Unicode Unihan Database（Unicode License v3）。仅展示有明确词源记载的名字，不编造寓意。',
    save: '收藏',
    saved: '已收藏',
    addCompare: '加入对比',
    inCompare: '已入对比 · 去对比 ↗',
    more: '显示更多',
    male: '男生',
    female: '女生',
    count: '人',
  },
  en: {
    tabPhonetic: 'By Chinese sound',
    tabMeaning: 'By Chinese meaning',
    title: 'Find English names by Chinese meaning',
    help: 'Enter a Chinese name or meaning keyword (e.g. 浩然, 明轩, wisdom, bright). Matched using English Wiktionary etymologies and Unicode Unihan character definitions — no invented meanings.',
    placeholder: 'e.g. 浩然, 明轩, wisdom, bright',
    clear: 'Clear',
    examples: 'Try an example',
    sorted: 'Sorted by meaning relevance',
    loading: 'Loading etymology and character meaning data…',
    loadError: 'Could not load meaning data. Please retry.',
    retry: 'Retry',
    invalid: 'Enter a Chinese name, meaning keyword, or English word (1–30 characters).',
    noEvidence: 'No reliable meaning: the input has no verifiable meaning (for example, a character is only marked as used in names, or the English text is not a known meaning word), so no English names are recommended.',
    noMeaning: 'No reliable meaning, not used for matching: ',
    noMatch: 'No English names in the sourced etymology dataset directly match this query. To avoid inventing meanings, no forced results are shown; try themes like bright, wisdom, brave, grace, or peace.',
    parsedChars: 'Character definitions (Unihan)',
    parsedThemes: 'Matched themes',
    unknown: 'Characters without definitions omitted: ',
    offYear: 'Outside selected year Top 1000 · Sourced etymology',
    etymologyLabel: 'Etymology',
    sourceLink: 'English Wiktionary (CC BY-SA 4.0)',
    attribution: 'Sources: English name etymologies from English Wiktionary (CC BY-SA 4.0); Chinese character definitions from the Unicode Unihan Database (Unicode License v3). Only names with sourced etymologies are shown.',
    save: 'Save',
    saved: 'Saved',
    addCompare: 'Add to compare',
    inCompare: 'In compare · View ↗',
    more: 'Show more',
    male: 'Male',
    female: 'Female',
    count: 'births',
  },
};

export function browseModeSwitcher(mode: BrowseRecommendMode, locale: 'zh' | 'en'): string {
  const m = meaningText[locale];
  const label = locale === 'zh' ? '推荐方式' : 'Recommendation mode';
  return '<div class="recommend-mode" role="group" aria-label="' + label + '">'
    + '<button type="button" data-browse-mode="phonetic" aria-pressed="' + String(mode === 'phonetic') + '">' + m.tabPhonetic + '</button>'
    + '<button type="button" data-browse-mode="meaning" aria-pressed="' + String(mode === 'meaning') + '">' + m.tabMeaning + '</button>'
    + '<button type="button" data-browse-mode="sibling" aria-pressed="' + String(mode === 'sibling') + '">' + (locale === 'zh' ? '按兄弟姐妹名' : 'Sibling Match') + '</button>'
    + '</div>';
}

export function meaningForm(input: string, locale: 'zh' | 'en'): string {
  const m = meaningText[locale];
  const examples = locale === 'zh'
    ? ['浩然', '明轩', '清雅', '光明', '智慧', '勇敢', '优雅', '和平']
    : ['浩然', '明轩', '清雅', 'wisdom', 'bright', 'brave', 'grace', 'peace'];
  const exampleBtns = examples.map(x => '<button type="button" data-meaning-example="' + esc(x) + '">' + esc(x) + '</button>').join('');
  return '<div class="phonetic-form meaning-form">'
    + '<label for="meaning-input">' + m.title + '</label>'
    + '<div class="phonetic-input-row">'
    + '<input id="meaning-input" value="' + esc(input) + '" placeholder="' + m.placeholder + '" autocomplete="off">'
    + '<button type="button" id="meaning-clear">' + m.clear + '</button>'
    + '</div>'
    + (input.trim() ? '' : '<div class="phonetic-examples"><span>' + m.examples + '</span>' + exampleBtns + '</div>')
    + '</div>';
}

export interface MeaningResultsRenderOptions {
  locale: 'zh' | 'en';
  year: number;
  loading: boolean;
  failed: boolean;
  parsed: ParsedMeaningQuery | null;
  matches: MeaningMatch[];
  visible: number;
  selectedNames: Set<string>;
  compareNames: Set<string>;
  hearItLabel: string;
  listenLabel: string;
  pairingHtml: (name: string) => string;
  extrasHtml: (name: string) => string;
  sources?: { wiktionary?: MeaningSourceInfo; unihan?: MeaningSourceInfo };
  openDetails?: Set<string>;
}

export function renderMeaningResults(opts: MeaningResultsRenderOptions): string {
  const m = meaningText[opts.locale];
  if (opts.loading) return '<p class="status" role="status">' + m.loading + '</p>';
  if (opts.failed) return '<p class="status" role="alert">' + m.loadError + '</p><button type="button" id="meaning-retry">' + m.retry + '</button>';
  if (!opts.parsed) return '<p class="status" role="alert">' + m.invalid + '</p>';
  const charPills = opts.parsed.chars
    .filter(c => c.definition)
    .map(c => '<span class="meaning-char-pill"><strong>' + esc(c.char) + '</strong> ' + esc(c.definition) + '</span>')
    .join('');
  const phraseThemes = opts.parsed.userPhrases.map(p => p.theme);
  const themePills = phraseThemes
    .map(th => '<span class="meaning-theme-pill">' + esc(opts.locale === 'zh' ? th.labelZh : th.labelEn) + '</span>')
    .join('');
  const noMeaningNote = opts.parsed.noMeaningChars.length
    ? '<p class="phonetic-note">' + m.noMeaning + esc(opts.parsed.noMeaningChars.join('、')) + '</p>'
    : '';

  if (!opts.parsed.hasEvidence) {
    const header = charPills
      ? '<div class="meaning-parsed"><div class="meaning-parsed-row"><span class="meaning-parsed-label">' + m.parsedChars + '</span><div class="meaning-pill-list">' + charPills + '</div></div>' + noMeaningNote + '</div>'
      : '';
    return header + '<p class="status" role="status">' + m.noEvidence + '</p>';
  }

  const infoContent = '<div class="meaning-parsed">'
    + (charPills ? '<div class="meaning-parsed-row"><span class="meaning-parsed-label">' + m.parsedChars + '</span><div class="meaning-pill-list">' + charPills + '</div></div>' : '')
    + (themePills ? '<div class="meaning-parsed-row"><span class="meaning-parsed-label">' + m.parsedThemes + '</span><div class="meaning-pill-list">' + themePills + '</div></div>' : '')
    + '</div>';
  const warnings = noMeaningNote + (opts.parsed.unknownChars.length ? '<p class="phonetic-note">' + m.unknown + esc(opts.parsed.unknownChars.join(opts.locale === 'zh' ? '、' : ', ')) + '</p>' : '');
  const parsedHeader = ((charPills || themePills)
    ? '<details class="meaning-input-details" data-meaning-disclosure="input"' + (opts.openDetails?.has('input') ? ' open' : '') + '><summary>'
      + (opts.locale === 'zh' ? '输入词的释义' : 'Meaning of your input') + '</summary>' + infoContent + '</details>'
    : '');

  if (!opts.matches.length) {
    return warnings + parsedHeader + '<p class="status" role="status">' + m.noMatch + '</p><p class="meaning-attribution">' + m.attribution + '</p>';
  }

  const cards = opts.matches.slice(0, opts.visible).map(item => {
    const { entry, rank, occurrences, matchedGender, inSelectedYear } = item;
    const isSaved = opts.selectedNames.has(entry.name);
    const isCompared = opts.compareNames.has(entry.name.toLowerCase());
    const genderText = matchedGender === 'male' ? m.male : m.female;
    const metaLine = inSelectedYear && rank !== null && occurrences !== null
      ? '#' + rank + ' · ' + opts.year + ' · ' + genderText + ' · ' + occurrences.toLocaleString(opts.locale) + ' ' + m.count
      : m.offYear + ' · ' + genderText;
    const reason = opts.locale === 'zh' ? item.reasonZh : item.reasonEn;
    const origin = (opts.locale === 'zh' ? '名字语源：' : 'Name origin: ') + originLabel(entry.origin, opts.locale);
    const slowLabel = opts.locale === 'zh' ? '慢速跟读' : 'Listen slowly';
    const compareAction = isCompared
      ? '<a class="meaning-compare-link" href="#/compare">' + m.inCompare + '</a>'
      : '<button type="button" data-add-compare="' + esc(entry.name) + '" data-gender="' + matchedGender + '">' + m.addCompare + '</button>';

    const zh = opts.locale === 'zh';
    const key = 'name:' + entry.name;
    const matched = item.matchedChars.length
      ? item.matchedChars.map(ch => '「' + ch + '」').join('')
      : '';
    const matchLabel = matched
      ? (zh ? '对应' + matched : 'Matches ' + matched)
      : '';
    const shortReason = (matchLabel ? '<span class="meaning-match">' + esc(matchLabel) + '</span>' : '')
      + '<span>' + esc(item.gloss || item.matchedTokens.join(', ')) + '</span>';
    const pairing = opts.pairingHtml(entry.name);
    return '<article class="meaning-card">'
      + '<div class="meaning-card-name"><h3>' + esc(entry.name) + '</h3>'
      + '<p class="phonetic-meta">' + esc(metaLine) + '</p></div>'
      + '<p class="meaning-reason">' + shortReason + '</p>'
      + '<div class="phonetic-actions meaning-primary-actions">'
      + '<button type="button" data-speak="' + esc(entry.name) + '" data-speak-surname aria-label="' + esc(opts.listenLabel) + ' ' + esc(entry.name) + '">' + esc(opts.hearItLabel) + '</button>'
      + '<button type="button" data-select="' + esc(entry.name) + '" data-gender="' + matchedGender + '" aria-pressed="' + String(isSaved) + '" aria-label="' + esc((isSaved ? m.saved : m.save) + ' ' + entry.name) + '">' + (isSaved ? '✓ ' + m.saved : m.save) + '</button>'
      + '</div>'
      + '<details class="meaning-details" data-meaning-disclosure="' + esc(key) + '"' + (opts.openDetails?.has(key) ? ' open' : '') + '>'
      + '<summary aria-label="' + esc(entry.name + (zh ? ' 的词源与用法' : ': etymology and usage')) + '">' + (zh ? '词源与用法' : 'Etymology and usage') + '</summary>'
      + '<div class="meaning-detail-body">'
      + '<p class="phonetic-meta meaning-origin phonetic-score">' + esc(origin) + '</p>'
      + '<p class="meaning-reason meaning-full-reason">' + esc(reason) + '</p>'
      + '<p class="meaning-etymology"><span>' + m.etymologyLabel + ':</span> ' + esc(entry.etymology)
      + ' <a href="' + esc(entry.sourceUrl) + '" target="_blank" rel="noopener noreferrer">' + m.sourceLink + ' ↗</a></p>'
      + '<div class="phonetic-actions">'
      + '<button type="button" class="speak-slow" data-speak="' + esc(entry.name) + '" data-speak-surname data-speak-slow aria-label="' + slowLabel + ' ' + esc(entry.name) + '">' + slowLabel + '</button>'
      + compareAction
      + '</div>'
      + pairing
      + opts.extrasHtml(entry.name)
      + '</div></details>'
      + '</article>';
  }).join('');

  const moreBtn = opts.visible < opts.matches.length
    ? '<button type="button" id="meaning-more" class="load-more">' + m.more + '</button>'
    : '';

  return warnings + '<div class="meaning-list">' + cards + '</div>' + moreBtn + parsedHeader + '<p class="meaning-attribution">' + m.attribution + '</p>';
}
