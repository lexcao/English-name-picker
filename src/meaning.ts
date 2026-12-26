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
  'also', 'used', 'surname', 'name', 'character', 'particle', 'final', 'modal', 'variant',
  'classifier', 'measure', 'word', 'same', 'like', 'kind', 'type', 'sort', 'place', 'state',
  'province', 'county', 'dynasty', 'ancient', 'chinese', 'radical', 'phonetic', 'see',
  'make', 'take', 'give', 'come', 'go', 'get', 'put', 'set', 'have', 'has', 'had', 'do',
]);

export interface CharMeaningInfo {
  char: string;
  definition: string;
  tokens: string[];
  themes: MeaningTheme[];
}

export interface ParsedMeaningQuery {
  raw: string;
  kind: 'chinese' | 'english' | 'mixed';
  chars: CharMeaningInfo[];
  unknownChars: string[];
  directTokens: string[];
  matchedThemes: MeaningTheme[];
  hasEvidence: boolean;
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

function tokenizeEnglish(text: string): string[] {
  return [...new Set(
    text
      .toLowerCase()
      .replace(/[^a-z\s-]/g, ' ')
      .split(/[\s-]+/)
      .filter(w => w.length >= 3 && !STOP_EN.has(w))
  )];
}

const SUFFIXES = ['s', 'es', 'ed', 'er', 'est', 'ly', 'ful', 'ness', 'ous', 'al', 'ic', 'ity', 'y'];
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

function themesForTokens(tokens: string[]): MeaningTheme[] {
  const out: MeaningTheme[] = [];
  for (const theme of MEANING_THEMES) {
    if (tokens.some(tk => theme.enTerms.some(et => stemMatch(tk, et)))) {
      out.push(theme);
    }
  }
  return out;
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
  const directTokens = new Set<string>();
  const themeMap = new Map<string, MeaningTheme>();

  // 1. Match multi-character Chinese theme phrases first
  if (hasCjk) {
    for (const theme of MEANING_THEMES) {
      if (theme.zhTerms.some(term => term.length >= 2 && trimmed.includes(term))) {
        themeMap.set(theme.id, theme);
        for (const et of theme.enTerms.slice(0, 6)) directTokens.add(et);
      }
    }

    const cjkChars = [...trimmed].filter(ch => CJK_RE.test(ch));
    const seen = new Set<string>();
    for (const ch of cjkChars) {
      if (seen.has(ch)) continue;
      seen.add(ch);
      const def = unihanChars[ch];
      const tokens = def ? tokenizeEnglish(def) : [];
      const charThemes = new Map<string, MeaningTheme>();
      for (const theme of MEANING_THEMES) {
        if (theme.zhTerms.includes(ch)) charThemes.set(theme.id, theme);
      }
      for (const t of themesForTokens(tokens)) charThemes.set(t.id, t);

      if (def) {
        chars.push({ char: ch, definition: def, tokens, themes: [...charThemes.values()] });
        for (const tk of tokens) directTokens.add(tk);
      } else if (charThemes.size > 0) {
        chars.push({ char: ch, definition: '', tokens: [], themes: [...charThemes.values()] });
      } else {
        unknownChars.push(ch);
      }
      for (const [id, th] of charThemes.entries()) themeMap.set(id, th);
    }
  }

  // 2. Match English tokens directly
  if (hasLatin) {
    const enTokens = tokenizeEnglish(trimmed);
    for (const tk of enTokens) directTokens.add(tk);
    for (const th of themesForTokens(enTokens)) themeMap.set(th.id, th);
  }

  const matchedThemes = [...themeMap.values()];
  const hasEvidence = directTokens.size > 0 || matchedThemes.length > 0;

  return {
    raw: trimmed,
    kind: hasCjk && hasLatin ? 'mixed' : hasCjk ? 'chinese' : 'english',
    chars,
    unknownChars,
    directTokens: [...directTokens],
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

  // If 3-4 CJK chars, give slightly higher weight to the last 2 characters (given name part)
  const givenCharSet = new Set(
    parsed.chars.length >= 3 ? parsed.chars.slice(-2).map(c => c.char) : parsed.chars.map(c => c.char)
  );

  const results: MeaningMatch[] = [];

  for (const entry of entries) {
    if (options.gender !== 'all' && !entry.genders.includes(options.gender)) continue;

    let score = 0;
    const matchedTokens = new Set<string>();
    const matchedChars = new Set<string>();
    const matchedThemes = new Map<string, { id: string; labelZh: string; labelEn: string }>();

    // 1. Direct character Unihan token match -> highest precision
    for (const ch of parsed.chars) {
      const weight = givenCharSet.has(ch.char) ? 1.25 : 0.85;
      let charHit = false;
      for (const tk of ch.tokens) {
        const hitKw = entry.keywords.find(kw => stemMatch(tk, kw));
        if (hitKw) {
          score += (tk === hitKw ? 14 : 9) * weight;
          matchedTokens.add(hitKw);
          matchedChars.add(ch.char);
          charHit = true;
        }
      }
      if (!charHit) {
        for (const th of ch.themes) {
          const hitKw = entry.keywords.find(kw => th.enTerms.some(et => stemMatch(et, kw)));
          if (hitKw) {
            score += 7 * weight;
            matchedTokens.add(hitKw);
            matchedChars.add(ch.char);
            matchedThemes.set(th.id, { id: th.id, labelZh: th.labelZh, labelEn: th.labelEn });
          }
        }
      } else {
        for (const th of ch.themes) {
          if (entry.keywords.some(kw => th.enTerms.some(et => stemMatch(et, kw)))) {
            matchedThemes.set(th.id, { id: th.id, labelZh: th.labelZh, labelEn: th.labelEn });
          }
        }
      }
    }

    // 2. Direct English / phrase token match (for English inputs or Chinese theme phrases)
    for (const tk of parsed.directTokens) {
      const hitKw = entry.keywords.find(kw => stemMatch(tk, kw));
      if (hitKw) {
        score += tk === hitKw ? 8 : 5;
        matchedTokens.add(hitKw);
      }
    }

    // 3. Theme-level match
    for (const th of parsed.matchedThemes) {
      const hitKw = entry.keywords.find(kw => th.enTerms.some(et => stemMatch(et, kw)));
      if (hitKw) {
        score += 6;
        matchedTokens.add(hitKw);
        matchedThemes.set(th.id, { id: th.id, labelZh: th.labelZh, labelEn: th.labelEn });
      }
    }

    if (score <= 0 || matchedTokens.size === 0) continue;

    const yearRow = rowMap.get(entry.name);
    const inSelectedYear = Boolean(yearRow);
    // Gentle boost for names actually ranked in the selected birth year
    const yearBoost = yearRow ? Math.max(2, 10 - Math.floor(yearRow.rank / 120)) : 0;
    const totalScore = Math.round((score + yearBoost) * 10) / 10;

    const matchedCharArr = [...matchedChars];
    const matchedThemeArr = [...matchedThemes.values()];
    const matchedTokenArr = [...matchedTokens].slice(0, 4);
    const glossPreview = entry.glosses.slice(0, 2).join('; ');
    const origZh = originLabel(entry.origin, 'zh');
    const origEn = originLabel(entry.origin, 'en');

    const charPartZh = matchedCharArr.length ? `对应「${matchedCharArr.join('」「')}」` : '';
    const themePartZh = matchedThemeArr.length ? `寓意「${matchedThemeArr.map(t => t.labelZh).slice(0, 2).join(' / ')}」` : '';
    const prefixZh = [charPartZh, themePartZh].filter(Boolean).join(' · ') || `匹配关键词「${matchedTokenArr.join(', ')}」`;
    const reasonZh = `${prefixZh}，词源义为 “${glossPreview}”（${origZh}）。`;

    const charPartEn = matchedCharArr.length ? `Matches 「${matchedCharArr.join('」「')}」` : '';
    const themePartEn = matchedThemeArr.length ? `theme “${matchedThemeArr.map(t => t.labelEn).slice(0, 2).join(' / ')}”` : '';
    const prefixEn = [charPartEn, themePartEn].filter(Boolean).join(' · ') || `Matches “${matchedTokenArr.join(', ')}”`;
    const reasonEn = `${prefixEn}; etymology gloss: “${glossPreview}” (${origEn}).`;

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
