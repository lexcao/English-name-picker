export interface NameMeaningEntry {
  name: string;
  genders: ('male' | 'female')[];
  origin: string;
  glosses: string[];
  keywords: string[];
  etymology: string;
  sourceUrl: string;
}

export interface MeaningSourceInfo {
  name: string;
  url: string;
  license: string;
  licenseUrl: string;
  generatedAt?: string;
}

export interface NameMeaningDataset {
  source: MeaningSourceInfo;
  entries: NameMeaningEntry[];
}

export interface UnihanDataset {
  source: MeaningSourceInfo;
  chars: Record<string, string>;
}

export interface MeaningTheme {
  id: string;
  labelZh: string;
  labelEn: string;
  zhTerms: string[];
  enTerms: string[];
}

export const MEANING_THEMES: MeaningTheme[] = [
  {
    id: 'light',
    labelZh: '光明 · 明亮',
    labelEn: 'Light & Brightness',
    zhTerms: ['光明', '明亮', '光', '明', '亮', '耀', '辉', '晖', '晨', '曦', '阳', '晴', '朗', '灿', '照', '焕', '昕', '旭', '晓', '星', '月'],
    enTerms: ['bright', 'light', 'shining', 'shine', 'clear', 'dawn', 'sun', 'star', 'moon', 'radiant', 'brilliant', 'luminous', 'daybreak', 'gleam', 'torch', 'white'],
  },
  {
    id: 'wisdom',
    labelZh: '智慧 · 聪慧',
    labelEn: 'Wisdom & Intellect',
    zhTerms: ['智慧', '聪明', '聪慧', '智', '慧', '聪', '哲', '思', '睿', '博', '学', '敏', '颖', '知', '识', '悟', '谋'],
    enTerms: ['wisdom', 'wise', 'intelligent', 'intelligence', 'sage', 'mind', 'thought', 'think', 'counsel', 'prudent', 'clever', 'learned', 'knowledge', 'sense'],
  },
  {
    id: 'strength',
    labelZh: '勇敢 · 坚定',
    labelEn: 'Strength & Courage',
    zhTerms: ['勇敢', '坚强', '坚定', '力量', '勇', '刚', '毅', '坚', '强', '武', '威', '雄', '猛', '壮', '劲', '恒', '志', '岩', '石', '铁'],
    enTerms: ['brave', 'strong', 'strength', 'firmness', 'firm', 'bold', 'courage', 'courageous', 'lion', 'warrior', 'mighty', 'power', 'powerful', 'rock', 'stone', 'hardy', 'manly', 'willpower', 'enduring'],
  },
  {
    id: 'grace',
    labelZh: '优雅 · 恩典',
    labelEn: 'Grace & Beauty',
    zhTerms: ['优雅', '端庄', '恩典', '仁慈', '温柔', '美丽', '雅', '美', '丽', '婉', '淑', '娴', '秀', '娇', '婷', '娜', '恩', '慈', '柔', '惠', '仪'],
    enTerms: ['grace', 'gracious', 'graceful', 'elegant', 'beauty', 'beautiful', 'fair', 'lovely', 'charming', 'kind', 'gentle', 'mercy', 'merciful', 'favor', 'favour', 'sweet', 'pleasant'],
  },
  {
    id: 'peace',
    labelZh: '和平 · 安宁',
    labelEn: 'Peace & Serenity',
    zhTerms: ['和平', '安宁', '宁静', '祥和', '安', '宁', '静', '平', '和', '恬', '淡', '舒', '泰', '康', '顺', '稳'],
    enTerms: ['peace', 'peaceful', 'calm', 'serene', 'quiet', 'tranquil', 'harmony', 'rest', 'olive', 'gentle', 'still', 'safe'],
  },
  {
    id: 'victory',
    labelZh: '胜利 · 荣耀',
    labelEn: 'Victory & Glory',
    zhTerms: ['胜利', '荣耀', '成功', '辉煌', '胜', '荣', '耀', '功', '成', '勋', '冠', '凯', '杰', '豪', '俊', '名', '誉', '扬'],
    enTerms: ['victory', 'victorious', 'conqueror', 'conquer', 'glory', 'glorious', 'famous', 'fame', 'renown', 'crown', 'laurel', 'triumph', 'winner', 'honor', 'honour'],
  },
  {
    id: 'joy',
    labelZh: '喜悦 · 幸福',
    labelEn: 'Joy & Blessing',
    zhTerms: ['喜悦', '快乐', '幸福', '幸运', '吉祥', '乐', '喜', '欢', '欣', '悦', '福', '祥', '瑞', '吉', '嘉', '庆', '笑', '怡'],
    enTerms: ['joy', 'joyful', 'happy', 'happiness', 'glad', 'blessed', 'blessing', 'fortunate', 'fortune', 'lucky', 'cheerful', 'merry', 'delight', 'laugh', 'prosperous'],
  },
  {
    id: 'love',
    labelZh: '珍爱 · 友善',
    labelEn: 'Love & Friendship',
    zhTerms: ['爱', '珍爱', '友善', '忠诚', '仁爱', '友', '善', '亲', '诚', '信', '忠', '仁', '义', '情', '心', '恋', '慕'],
    enTerms: ['love', 'beloved', 'dear', 'friend', 'friendly', 'loyal', 'faithful', 'devoted', 'heart', 'cherish', 'affection', 'fond', 'companion', 'good', 'virtuous'],
  },
  {
    id: 'protect',
    labelZh: '守护 · 担当',
    labelEn: 'Protection & Guidance',
    zhTerms: ['守护', '保护', '捍卫', '护', '守', '卫', '保', '佑', '盾', '城', '邦', '家'],
    enTerms: ['protect', 'protector', 'defend', 'defender', 'guard', 'guardian', 'ward', 'helmet', 'shield', 'keeper', 'watch', 'save', 'shepherd'],
  },
  {
    id: 'pure',
    labelZh: '清澈 · 纯洁',
    labelEn: 'Purity & Clarity',
    zhTerms: ['清澈', '纯洁', '纯净', '真诚', '清', '纯', '洁', '净', '白', '素', '真', '莹', '冰', '雪', '玉'],
    enTerms: ['pure', 'purity', 'clear', 'clean', 'white', 'bright', 'innocent', 'true', 'sincere', 'honest', 'chaste', 'jade', 'pearl', 'crystal'],
  },
  {
    id: 'nature',
    labelZh: '自然 · 花木',
    labelEn: 'Nature & Blooms',
    zhTerms: ['自然', '花', '草', '木', '林', '森', '海', '洋', '江', '河', '川', '溪', '泉', '源', '山', '峰', '松', '柏', '莲', '兰', '薇', '梅', '竹', '春', '夏', '秋'],
    enTerms: ['lily', 'rose', 'violet', 'olive', 'laurel', 'flower', 'blossom', 'forest', 'wood', 'woods', 'meadow', 'valley', 'hill', 'mountain', 'sea', 'ocean', 'water', 'spring', 'fountain', 'tree', 'ash', 'hazel', 'heather', 'jasmine', 'summer', 'autumn', 'april', 'may'],
  },
  {
    id: 'noble',
    labelZh: '宏大 · 尊贵',
    labelEn: 'Nobility & Greatness',
    zhTerms: ['宏大', '尊贵', '高贵', '领袖', '财富', '浩', '博', '宏', '伟', '大', '高', '轩', '宇', '宙', '天', '王', '君', '尊', '贵', '富', '丰', '盛', '昌', '隆'],
    enTerms: ['great', 'vast', 'abundant', 'noble', 'royal', 'king', 'ruler', 'prince', 'princess', 'lord', 'lady', 'wealth', 'wealthy', 'rich', 'riches', 'high', 'exalted', 'free', 'sovereign', 'leader'],
  },
  {
    id: 'life',
    labelZh: '生命 · 希望',
    labelEn: 'Life & Renewal',
    zhTerms: ['生命', '希望', '新生', '生', '活', '新', '希', '望', '灵', '气', '勃', '青', '长', '寿'],
    enTerms: ['life', 'living', 'live', 'alive', 'born', 'birth', 'reborn', 'new', 'young', 'youth', 'hope', 'spirit', 'soul', 'breath', 'creation', 'beginning', 'origin', 'long'],
  },
];

const CJK_RE = /[\u4e00-\u9fff]/;
const STOP_EN = new Set([
  'a', 'an', 'the', 'of', 'to', 'in', 'on', 'at', 'by', 'for', 'from', 'with', 'or', 'and',
  'as', 'be', 'is', 'are', 'was', 'were', 'one', 'two', 'three', 'very', 'more', 'most',
  'also', 'used', 'surname', 'name', 'names', 'character', 'particle', 'final', 'modal', 'variant',
  'classifier', 'measure', 'word', 'same', 'like', 'kind', 'type', 'sort', 'place', 'state',
  'province', 'county', 'dynasty', 'ancient', 'chinese', 'radical', 'phonetic', 'see',
  'make', 'take', 'give', 'come', 'go', 'get', 'put', 'set', 'have', 'has', 'had', 'do',
  'forming', 'agent', 'nouns', 'earthly', 'prefix', 'people', 'translit', 'transliteration',
]);

const COLOR_WORDS = 'brown|blue|red|green|yellow|black|white|gray|grey|pink|purple|orange|blond|blonde|violet|golden';

export interface CharMeaningInfo {
  char: string;
  definition: string;
  tokens: string[];
  themes: MeaningTheme[];
  reliable: boolean;
}

export interface UserMeaningPhrase {
  term: string;
  theme: MeaningTheme;
}

export interface ParsedMeaningQuery {
  raw: string;
  kind: 'chinese' | 'english' | 'mixed';
  chars: CharMeaningInfo[];
  unknownChars: string[];
  noMeaningChars: string[];
  directTokens: string[];
  userPhrases: UserMeaningPhrase[];
  matchedThemes: MeaningTheme[];
  hasEvidence: boolean;
}

const SUFFIXES = ['s', 'es', 'ed', 'er', 'est', 'ful', 'ness', 'ous', 'al', 'ic', 'ity', 'y'];
function stemMatch(a: string, b: string): boolean {
  if (a === b) return true;
  if (a.length < 4 || b.length < 4) return false;
  const [shorter, longer] = a.length < b.length ? [a, b] : [b, a];
  if (longer.startsWith(shorter)) {
    const rest = longer.slice(shorter.length);
    if (SUFFIXES.includes(rest)) return true;
  }
  if (shorter.endsWith('e') && longer.startsWith(shorter.slice(0, -1))) {
    const rest = longer.slice(shorter.length - 1);
    if (['ing', 'ed', 'er', 'ous', 'ious', 'y', 'ity', 'al', 'ance'].includes(rest)) return true;
  }
  return false;
}

function isMetadataSense(sense: string): boolean {
  const s = sense.toLowerCase().replace(/\s+/g, ' ').trim();
  if (!s) return true;
  if (/\bearthly branch\b/.test(s)) return true;
  if (/\bused in\b[\s\S]*\bnames\b/.test(s)) return true;
  if (/\bpeople's names\b/.test(s)) return true;
  if (/^(a |an )?surname\b/.test(s)) return true;
  if (/\bphonetic\b/.test(s)) return true;
  if (/\bkangxi radical\b/.test(s) || /^rad\.?\s*\d+/.test(s)) return true;
  if (/\btranslit/.test(s)) return true;
  return false;
}

function lightIsBrightness(sense: string): boolean {
  const s = sense.toLowerCase();
  if (!/\blight\b/.test(s)) return true;
  if (new RegExp('\\blight\\s+(?:' + COLOR_WORDS + ')\\b').test(s)) return false;
  if (/\blight\s+(rain|carriage|fire)\b/.test(s)) return false;
  if (/\bsmall light\b/.test(s)) return false;
  return true;
}

export function meaningTokens(text: string): string[] {
  const senses = text.split(/[;；]/).map(s => s.trim()).filter(Boolean);
  const tokens = new Set<string>();
  for (const sense of senses) {
    if (isMetadataSense(sense)) continue;
    const senseForTokens = sense.replace(/\b(?:graced\s+)?with child\b/gi, ' ');
    const keepLight = lightIsBrightness(sense);
    const words = senseForTokens
      .toLowerCase()
      .replace(/[^a-z\s-]/g, ' ')
      .split(/[\s-]+/)
      .filter(w => w.length >= 3 && !STOP_EN.has(w));
    for (const w of words) {
      if (w === 'light' && !keepLight) continue;
      if (w === 'branch' && /\bearthly branch\b/i.test(sense)) continue;
      tokens.add(w);
    }
  }
  return [...tokens];
}

function themesForTokens(tokens: string[]): MeaningTheme[] {
  const out: MeaningTheme[] = [];
  for (const theme of MEANING_THEMES) {
    if (tokens.some(tk => theme.enTerms.some(et => stemMatch(tk, et)))) out.push(theme);
  }
  return out;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function appearsInDisplayedEtymology(etymology: string, phrase: string): boolean {
  const needle = phrase.trim().toLowerCase();
  if (!needle) return false;
  const hay = etymology.toLowerCase();
  if (hay.includes(needle)) return true;
  const words = needle.match(/[a-z]{3,}/g) ?? [];
  if (!words.length) return false;
  return words.every(w => new RegExp('(^|[^a-z])' + escapeRegExp(w) + '([^a-z]|$)').test(hay));
}

function displayedGlosses(entry: NameMeaningEntry): string[] {
  return entry.glosses.filter(g => appearsInDisplayedEtymology(entry.etymology, g));
}

function entryMeaningTokens(entry: NameMeaningEntry): string[] {
  const fromGlosses = displayedGlosses(entry).flatMap(g => meaningTokens(g));
  return [...new Set(fromGlosses)].filter(tk => appearsInDisplayedEtymology(entry.etymology, tk));
}

function matchedGloss(entry: NameMeaningEntry, tokens: string[]): string {
  const hits = displayedGlosses(entry).filter(g => {
    const gt = meaningTokens(g);
    return tokens.some(tk => gt.some(gTok => stemMatch(tk, gTok)));
  });
  if (hits.length) return hits.slice(0, 2).join('; ');
  return displayedGlosses(entry).slice(0, 2).join('; ');
}

export function parseMeaningInput(
  raw: string,
  unihanChars: Record<string, string>,
): ParsedMeaningQuery | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 30) return null;

  const hasCjk = CJK_RE.test(trimmed);
  const hasLatin = /[a-zA-Z]/.test(trimmed);
  if (!hasCjk && !hasLatin) return null;

  const chars: CharMeaningInfo[] = [];
  const unknownChars: string[] = [];
  const noMeaningChars: string[] = [];
  const directTokens = new Set<string>();
  const userPhrases: UserMeaningPhrase[] = [];
  const themeMap = new Map<string, MeaningTheme>();

  if (hasCjk) {
    for (const theme of MEANING_THEMES) {
      for (const term of theme.zhTerms) {
        if (term.length >= 2 && trimmed.includes(term) && !userPhrases.some(p => p.term === term)) {
          userPhrases.push({ term, theme });
          themeMap.set(theme.id, theme);
        }
      }
    }

    const cjkChars = [...trimmed].filter(ch => CJK_RE.test(ch));
    const seen = new Set<string>();
    for (const ch of cjkChars) {
      if (seen.has(ch)) continue;
      seen.add(ch);
      const def = unihanChars[ch] ?? '';
      const tokens = def ? meaningTokens(def) : [];
      const charThemes = themesForTokens(tokens);
      if (!def) {
        unknownChars.push(ch);
        continue;
      }
      const reliable = tokens.length > 0;
      chars.push({ char: ch, definition: def, tokens, themes: charThemes, reliable });
      if (!reliable) noMeaningChars.push(ch);
      for (const tk of tokens) directTokens.add(tk);
      for (const th of charThemes) themeMap.set(th.id, th);
    }
  }

  if (hasLatin) {
    const enTokens = meaningTokens(trimmed);
    const known = enTokens.filter(tk =>
      MEANING_THEMES.some(theme => theme.enTerms.some(et => stemMatch(tk, et)))
    );
    for (const tk of known) directTokens.add(tk);
    for (const th of themesForTokens(known)) themeMap.set(th.id, th);
  }

  const matchedThemes = [...themeMap.values()];
  const hasEvidence = [...directTokens].length > 0 || userPhrases.length > 0 || chars.some(c => c.reliable);

  return {
    raw: trimmed,
    kind: hasCjk && hasLatin ? 'mixed' : hasCjk ? 'chinese' : 'english',
    chars,
    unknownChars,
    noMeaningChars,
    directTokens: [...directTokens],
    userPhrases,
    matchedThemes,
    hasEvidence,
  };
}

const ORIGIN_ZH: Record<string, string> = {
  Latin: '拉丁语',
  'Late Latin': '晚期拉丁语',
  'Medieval Latin': '中世纪拉丁语',
  'Ancient Greek': '古希腊语',
  'Koine Greek': '通用希腊语',
  Greek: '希腊语',
  Hebrew: '希伯来语',
  'Biblical Hebrew': '圣经希伯来语',
  Aramaic: '亚兰语',
  'Old English': '古英语',
  'Middle English': '中古英语',
  English: '英语',
  'Old High German': '古高地德语',
  German: '德语',
  'Proto-Germanic': '原始日耳曼语',
  'Old French': '古法语',
  French: '法语',
  'Anglo-Norman': '盎格鲁-诺曼语',
  Irish: '爱尔兰语',
  'Scottish Gaelic': '苏格兰盖尔语',
  Welsh: '威尔士语',
  'Old Norse': '古诺尔斯语',
  Spanish: '西班牙语',
  Italian: '意大利语',
  Arabic: '阿拉伯语',
  Persian: '波斯语',
  Sanskrit: '梵语',
};

export function originLabel(origin: string, locale: 'zh' | 'en'): string {
  return locale === 'zh' ? (ORIGIN_ZH[origin] ?? origin) : origin;
}

export interface YearNameRow {
  name: string;
  gender: 'male' | 'female';
  occurrences: number;
  rank: number;
}

export interface MeaningMatch {
  entry: NameMeaningEntry;
  score: number;
  inSelectedYear: boolean;
  rank: number | null;
  occurrences: number | null;
  matchedGender: 'male' | 'female';
  matchedTokens: string[];
  matchedChars: string[];
  matchedThemes: { id: string; labelZh: string; labelEn: string }[];
  reasonZh: string;
  reasonEn: string;
}

export function recommendByMeaning(
  parsed: ParsedMeaningQuery,
  entries: NameMeaningEntry[],
  options: {
    gender: 'male' | 'female' | 'all';
    yearRows: YearNameRow[];
    limit?: number;
  },
): MeaningMatch[] {
  if (!parsed.hasEvidence) return [];

  const rowMap = new Map<string, YearNameRow>();
  for (const r of options.yearRows) {
    if (options.gender !== 'all' && r.gender !== options.gender) continue;
    const prev = rowMap.get(r.name);
    if (!prev || r.occurrences > prev.occurrences) rowMap.set(r.name, r);
  }

  const givenCharSet = new Set(
    parsed.chars.length >= 3 ? parsed.chars.slice(-2).map(c => c.char) : parsed.chars.map(c => c.char)
  );

  const results: MeaningMatch[] = [];

  for (const entry of entries) {
    if (options.gender !== 'all' && !entry.genders.includes(options.gender)) continue;
    const entryTokens = entryMeaningTokens(entry);
    if (!entryTokens.length) continue;

    let score = 0;
    const matchedTokens = new Set<string>();
    const matchedChars = new Set<string>();
    const matchedThemes = new Map<string, { id: string; labelZh: string; labelEn: string }>();
    const charEvidence = new Map<string, { definition: string; via: string[]; extended: boolean }>();
    const phraseHits: string[] = [];
    let englishHit = false;

    for (const ch of parsed.chars) {
      if (!ch.reliable) continue;
      const weight = givenCharSet.has(ch.char) ? 1.25 : 0.85;
      const via: string[] = [];
      for (const tk of ch.tokens) {
        const hitKw = entryTokens.find(kw => stemMatch(tk, kw));
        if (hitKw) {
          score += (tk === hitKw ? 14 : 9) * weight;
          matchedTokens.add(hitKw);
          matchedChars.add(ch.char);
          via.push(tk);
        }
      }
      const extended = false;
      if (via.length) {
        charEvidence.set(ch.char, { definition: ch.definition, via: [...new Set(via)], extended });
      }
    }

    for (const phrase of parsed.userPhrases) {
      const phraseTokens = [...phrase.term].flatMap(ch => parsed.chars.find(c => c.char === ch)?.tokens ?? []);
      if (!phraseTokens.length) continue;
      const hitKw = entryTokens.find(kw => phraseTokens.some(tk => stemMatch(tk, kw)));
      if (hitKw) {
        score += 8;
        matchedTokens.add(hitKw);
        phraseHits.push(phrase.term);
        matchedThemes.set(phrase.theme.id, { id: phrase.theme.id, labelZh: phrase.theme.labelZh, labelEn: phrase.theme.labelEn });
      }
    }

    if (parsed.kind === 'english' || parsed.kind === 'mixed') {
      for (const tk of parsed.directTokens) {
        const hitKw = entryTokens.find(kw => stemMatch(tk, kw));
        if (hitKw) {
          score += tk === hitKw ? 8 : 5;
          matchedTokens.add(hitKw);
          englishHit = true;
        }
      }
      if (!englishHit) {
        for (const th of themesForTokens(parsed.directTokens)) {
          const hitKw = entryTokens.find(kw => th.enTerms.some(et => stemMatch(et, kw)));
          if (hitKw) {
            score += 5;
            matchedTokens.add(hitKw);
            englishHit = true;
            matchedThemes.set(th.id, { id: th.id, labelZh: th.labelZh, labelEn: th.labelEn });
          }
        }
      }
    }

    if (score <= 0 || matchedTokens.size === 0) continue;
    if (!matchedChars.size && !phraseHits.length && !englishHit) continue;

    const yearRow = rowMap.get(entry.name);
    const inSelectedYear = Boolean(yearRow);
    const yearBoost = yearRow ? Math.max(2, 10 - Math.floor(yearRow.rank / 120)) : 0;
    const totalScore = Math.round((score + yearBoost) * 10) / 10;

    const matchedCharArr = [...matchedChars];
    const matchedThemeArr = [...matchedThemes.values()];
    const matchedTokenArr = [...matchedTokens].slice(0, 4);
    const glossPreview = matchedGloss(entry, matchedTokenArr);
    const origZh = originLabel(entry.origin, 'zh');
    const origEn = originLabel(entry.origin, 'en');

    const charBitsZh = matchedCharArr.map(ch => {
      const ev = charEvidence.get(ch);
      const def = ev?.definition ? 'Unihan 释义 “' + ev.definition + '”' : '';
      const ext = ev?.extended ? '，相关扩展' : '';
      return '对应「' + ch + '」' + (def ? '，' + def : '') + ext;
    });
    const phraseBitsZh = [...new Set(phraseHits)].map(term => '输入寓意「' + term + '」');
    const englishBitsZh = englishHit && !matchedCharArr.length && !phraseHits.length
      ? ['匹配输入词「' + parsed.raw + '」']
      : [];
    const prefixZh = [...charBitsZh, ...phraseBitsZh, ...englishBitsZh].join('；') || ('匹配关键词「' + matchedTokenArr.join(', ') + '」');
    const reasonZh = prefixZh + '，词源义为 “' + glossPreview + '”。';

    const charBitsEn = matchedCharArr.map(ch => {
      const ev = charEvidence.get(ch);
      const def = ev?.definition ? 'Unihan “' + ev.definition + '”' : '';
      const ext = ev?.extended ? ', related extension' : '';
      return 'Matches 「' + ch + '」' + (def ? ', ' + def : '') + ext;
    });
    const phraseBitsEn = [...new Set(phraseHits)].map(term => 'entered meaning “' + term + '”');
    const englishBitsEn = englishHit && !matchedCharArr.length && !phraseHits.length
      ? ['matches “' + parsed.raw + '”']
      : [];
    const prefixEn = [...charBitsEn, ...phraseBitsEn, ...englishBitsEn].join('; ') || ('Matches “' + matchedTokenArr.join(', ') + '”');
    const reasonEn = prefixEn + '; etymology gloss: “' + glossPreview + '”.';

    const matchedGender: 'male' | 'female' = yearRow
      ? yearRow.gender
      : options.gender !== 'all'
        ? options.gender
        : entry.genders[0];

    results.push({
      entry,
      score: totalScore,
      inSelectedYear,
      rank: yearRow ? yearRow.rank : null,
      occurrences: yearRow ? yearRow.occurrences : null,
      matchedGender,
      matchedTokens: matchedTokenArr,
      matchedChars: matchedCharArr,
      matchedThemes: matchedThemeArr,
      reasonZh,
      reasonEn,
    });
  }

  results.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.inSelectedYear !== b.inSelectedYear) return a.inSelectedYear ? -1 : 1;
    if (a.rank !== null && b.rank !== null && a.rank !== b.rank) return a.rank - b.rank;
    return a.entry.name.localeCompare(b.entry.name);
  });

  return results.slice(0, options.limit ?? 36);
}
