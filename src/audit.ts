import { normalizeName, extractTrendPoints, type TrendDataset, type TrendPoint, type Gender } from './compare.ts';

export function parseAuditHash(hash: string, yearRange: [number, number] = [1880, 2025]) {
  const [path, query = ''] = hash.replace(/^#/, '').split('?');
  const isAudit = path === '/audit';
  const params = new URLSearchParams(isAudit ? query : '');
  const rawYear = params.get('year') ?? '';
  const number = /^\d{4}$/.test(rawYear) ? Number(rawYear) : null;
  return { isAudit, name: normalizeName(params.get('name') ?? '') ?? '', year: number !== null && number >= yearRange[0] && number <= yearRange[1] ? number : null, surname: (params.get('surname') ?? '').trim().slice(0, 10) };
}
export function buildAuditHash(input: { name?: string; year?: number | null; surname?: string }) {
  const parts: string[] = [];
  const name = normalizeName(input.name ?? '');
  if (name) parts.push(`name=${encodeURIComponent(name)}`);
  if (input.year != null && /^\d{4}$/.test(String(input.year)) && input.year >= 1880 && input.year <= 2025) parts.push(`year=${input.year}`);
  const surname = (input.surname ?? '').trim().slice(0, 10);
  if (surname) parts.push(`surname=${encodeURIComponent(surname)}`);
  return '#/audit' + (parts.length ? '?' + parts.join('&') : '');
}
function stats(points: TrendPoint[]) {
  if (!points.length) return { peakYear: null, peakRank: null, peakDecade: null, centerYear: null, firstYear: null, lastYear: null, points };
  const peak = points.reduce((a, b) => b.rank < a.rank || (b.rank === a.rank && b.year > a.year) ? b : a);
  const weight = points.reduce((sum, p) => sum + 1001 - p.rank, 0);
  return { peakYear: peak.year, peakRank: peak.rank, peakDecade: Math.floor(peak.year / 10) * 10, centerYear: Math.round(points.reduce((sum, p) => sum + p.year * (1001 - p.rank), 0) / weight), firstYear: Math.min(...points.map(p => p.year)), lastYear: Math.max(...points.map(p => p.year)), points };
}
export function analyzeAudit(name: string, dataset: TrendDataset) {
  const male = stats(extractTrendPoints(name, 'male', dataset).points);
  const female = stats(extractTrendPoints(name, 'female', dataset).points);
  const recordedGenders: Gender[] = (['male', 'female'] as Gender[]).filter(g => (g === 'male' ? male : female).points.length > 0);
  const weightOf = (st: { points: TrendPoint[] }) => st.points.reduce((sum, p) => sum + 1001 - p.rank, 0);
  // 主性别按 SSA 采样排名权重之和判断（权重越大越常用），不是按上榜年数；只有一边有记录时就是那一边。
  const primaryGender: Gender | null = !recordedGenders.length ? null : recordedGenders.length === 1 ? recordedGenders[0] : weightOf(female) > weightOf(male) ? 'female' : 'male';
  const combined = stats([...male.points, ...female.points].sort((a, b) => a.year - b.year));
  return { ssaStatus: recordedGenders.length ? 'recorded' as const : 'unrecorded' as const, primaryGender, male, female, combined, recordedGenders };
}
export function generationGap(birthYear: number, centerYear: number) {
  const diff = birthYear - centerYear, years = Math.abs(diff);
  const level: 'same' | 'slightly-older' | 'slightly-younger' | 'older' | 'younger' = years <= 6 ? 'same' : years <= 15 ? (diff > 0 ? 'slightly-older' : 'slightly-younger') : (diff > 0 ? 'older' : 'younger');
  return { diff, years, level };
}
type BirthRow = { name: string; rank: number; occurrences: number };
export function summarizeBirthYear(rowsMale: BirthRow[], rowsFemale: BirthRow[], name: string) {
  const find = (rows: BirthRow[]) => { const row = rows.find(r => r.name.toLowerCase() === name.trim().toLowerCase()); return row ? { rank: row.rank, occurrences: row.occurrences, recorded: true } : { rank: null, occurrences: null, recorded: false }; };
  return { male: find(rowsMale), female: find(rowsFemale) };
}
