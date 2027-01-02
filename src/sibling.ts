import { analyzeAudit } from './audit.ts';
import { SPELLING_GROUPS } from './audit-notes.ts';
import { englishSyllables } from './phonetic.ts';
import type { TrendDataset } from './compare.ts';

export type SiblingPerson = { name: string; gender: 'male' | 'female'; occurrences: number; rank: number; malePct?: number; femalePct?: number; maleRank?: number; femaleRank?: number };
export function normalizeSiblingName(name: string): string { return name.trim().replace(/\s+/g, ' ').toLowerCase(); }
export function endingFamily(name: string): string {
  const n = normalizeSiblingName(name);
  const families: [string, string[]][] = [
    ['ly', ['ley', 'lee', 'lie', 'ly']], ['n', ['en', 'an', 'on', 'in', 'yn', 'un']],
    ['a', ['ia', 'ah', 'a']], ['er', ['er', 'or', 'ar']], ['el', ['ell', 'el', 'le', 'al']], ['y', ['ie', 'ey', 'y']],
  ];
  for (const [family, endings] of families) if (endings.some(end => n.endsWith(end))) return family;
  return n.match(/[aeiouy]+[^aeiouy]+$/)?.[0] ?? n.slice(-1);
}
export function countSyllables(name: string): number {
  const n = normalizeSiblingName(name);
  const fixes: Record<string, number> = { noah: 2, liam: 2, emma: 2, olivia: 4, leo: 2, grace: 1, lucas: 2, aiden: 2, clara: 2, charlotte: 2 };
  return fixes[n] ?? englishSyllables(n).length;
}
export function recommendSiblings<T extends SiblingPerson>(referenceName: string, candidates: T[], trends: TrendDataset | null, options: { avoidSameInitial?: boolean } = {}) {
  const name = normalizeSiblingName(referenceName);
  const referenceValid = /^[a-z]+$/.test(name);
  const analysis = referenceValid && trends ? analyzeAudit(name, trends) : null;
  const referenceInSsa = analysis ? analysis.ssaStatus === 'recorded' : null;
  const referenceCenterYear = analysis ? (analysis.primaryGender ? analysis[analysis.primaryGender].centerYear : null) : null;
  const referenceSyllables = referenceValid ? countSyllables(name) : null;
  const eraStatus = !referenceValid ? 'invalid' as const : !trends ? 'pending' as const : referenceInSsa ? 'available' as const : 'unrecorded' as const;
  const variants = new Set((SPELLING_GROUPS.find(group => group.some(item => item.toLowerCase() === name)) ?? []).map(item => item.toLowerCase()));
  const results = !referenceValid ? [] : candidates.flatMap(entry => {
    const candidate = normalizeSiblingName(entry.name);
    if (candidate === name || variants.has(candidate) || endingFamily(candidate) === endingFamily(name) || ((options.avoidSameInitial ?? true) && candidate[0] === name[0])) return [];
    const syllableDiff = Math.abs(countSyllables(candidate) - referenceSyllables!);
    const candidateAnalysis = trends && referenceCenterYear !== null ? analyzeAudit(candidate, trends) : null;
    const center = candidateAnalysis?.primaryGender ? candidateAnalysis[candidateAnalysis.primaryGender].centerYear : null;
    const eraDiff = center !== null && referenceCenterYear !== null ? Math.abs(center - referenceCenterYear) : null;
    const sameInitial = candidate[0] === name[0];
    const reasons = ['尾音错开', sameInitial ? '同首字母' : '首字母错开'];
    const reasonsEn = ['Different ending', sameInitial ? 'Same initial' : 'Different initial'];
    if (syllableDiff <= 1) { reasons.push('音节协调'); reasonsEn.push('Similar syllable count'); }
    if (eraDiff !== null && eraDiff <= 12) { reasons.push(`年代气质接近（差 ${eraDiff} 年）`); reasonsEn.push(`Similar era (${eraDiff} years apart)`); }
    return [{ entry, reasons, reasonsEn, syllableDiff, eraDiff }];
  }).sort((a, b) => Number(a.syllableDiff > 1) - Number(b.syllableDiff > 1) || (a.eraDiff ?? Infinity) - (b.eraDiff ?? Infinity) || a.entry.rank - b.entry.rank || (a.entry.name < b.entry.name ? -1 : a.entry.name > b.entry.name ? 1 : 0));
  return { referenceName: name, referenceValid, referenceInSsa, referenceCenterYear, referenceSyllables, eraStatus, results };
}
