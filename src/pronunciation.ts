export type PronunciationLevel = 'easy' | 'moderate' | 'hard';
export type PronunciationReason = { code: 'th' | 'rl' | 'rhotic' | 'cluster' | 'final-cluster' | 'long'; zh: string; en: string };
export type PronunciationResult = { level: PronunciationLevel; labelZh: string; labelEn: string; reasons: PronunciationReason[]; isEasy: boolean };

const reasonsByCode: Record<PronunciationReason['code'], PronunciationReason> = {
  th: { code: 'th', zh: '含 th 咬舌音', en: 'Contains "th" sound' },
  rl: { code: 'rl', zh: 'r/l 连读较拗口', en: '"r" and "l" together' },
  rhotic: { code: 'rhotic', zh: '多重卷舌音较拗口', en: 'Repeated "r" sounds' },
  cluster: { code: 'cluster', zh: '辅音连缀较复杂', en: 'Complex consonant cluster' },
  'final-cluster': { code: 'final-cluster', zh: '词尾辅音较难收口', en: 'Hard final consonant cluster' },
  long: { code: 'long', zh: '音节较长，口头略慢', en: 'Long, many syllables' },
};

function syllables(name: string): number {
  let s = name.replace(/e$/, '');
  if (/[^aeiouy]le$/.test(name)) s = name.slice(0, -2) + 'a';
  const groups = s.match(/[aeiouy]+/g) ?? [];
  return groups.reduce((n, group) => n + 1 + (group.match(/i(?=[aou])/g)?.length ?? 0), 0);
}

export function assessPronunciation(name: string): PronunciationResult {
  const s = name.trim().toLowerCase().replace(/[^a-z]/g, '');
  const count = syllables(s);
  const th = s.includes('th') && !/^(thomas|thomson|thompson|theresa|therese|esther|matilda|mathilda|chatham)/.test(s);
  const adjacent = /rl|lr/.test(s);
  // rr is one sound (Harry, Garrett). Repeated r counts when two r sounds sit close (Aurora, Rory, Barbara), or when r and l switch back and forth (Laurel, Lorelei, Mallory).
  const collapsed = s.replace(/rr/g, 'r');
  const liquids = collapsed.match(/[rl]/g)?.join('') ?? '';
  const closeR = /r[^rl]?r/.test(collapsed);
  const switching = liquids.length >= 3 && liquids.includes('r') && liquids.includes('l');
  // Two r sounds further apart with a consonant cluster between them (Christopher: r … st … r).
  const rAt = [...collapsed].flatMap((ch, i) => ch === 'r' ? [i] : []);
  const between = rAt.length >= 2 ? collapsed.slice(rAt[0] + 1, rAt[rAt.length - 1]).replace(/ch|sh|ph|ck|ng|gh|wh|th|qu/g, 'c') : '';
  const spreadR = rAt.length >= 2 && /[^aeiouy]{2}/.test(between);
  const rhotic = closeR || switching || spreadR;
  const sounds = s.replace(/^(wr|kn)/, 'c').replace(/ch|sh|ph|ck|ng|gh|wh|th|qu/g, 'c').replace(/x/g, 'ks');
  const clusterMatch = /[^aeiouy]{3,}/.exec(sounds);
  const initialCluster = /^(sv|zv|dm|dv|kv|zl|vl|gn|zw)/.test(s);
  const final = /(lph|rth|rst|nds|rld|nct|mpt|ltz|rtz|ntz)$/.test(s);
  const cluster = !!clusterMatch || initialCluster;
  const codes: PronunciationReason['code'][] = [];
  if (th) codes.push('th');
  if (rhotic) codes.push('rhotic'); else if (adjacent) codes.push('rl');
  if (final) codes.push('final-cluster'); else if (cluster) codes.push('cluster');
  const major = codes.length;
  if (major && count >= 5) codes.push('long');
  const level: PronunciationLevel = rhotic || major >= 2 || (major > 0 && count >= 5) ? 'hard' : major ? 'moderate' : 'easy';
  const labels = { easy: ['好读', 'Easy to say'], moderate: ['略拗口', 'A bit tricky'], hard: ['较难读', 'Hard to say'] };
  return { level, labelZh: labels[level][0], labelEn: labels[level][1], reasons: codes.map(code => ({ ...reasonsByCode[code] })), isEasy: level === 'easy' };
}
export function filterEasyToSay<T extends { name: string }>(rows: T[]): T[] { return rows.filter(row => assessPronunciation(row.name).level === 'easy'); }
export function pronunciationLine(name: string, locale: 'zh' | 'en'): string {
  const result = assessPronunciation(name);
  if (result.isEasy) return locale === 'zh' ? '中文发音友好' : 'Easy for Chinese speakers to say';
  return [locale === 'zh' ? '中文发音' : 'For Chinese speakers', locale === 'zh' ? result.labelZh : result.labelEn, ...result.reasons.map(reason => reason[locale])].join(' · ');
}
