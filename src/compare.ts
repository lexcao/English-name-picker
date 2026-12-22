export type Gender = 'male' | 'female';
export type CompareGender = 'auto' | Gender;
export type EraTagId = 'timeless' | 'vintage' | 'rising' | 'era-peak' | 'rare';

export interface TrendDataset {
  years: number[];
  male: Record<string, number[]>;
  female: Record<string, number[]>;
}

export interface TrendPoint {
  year: number;
  rank: number;
}

export interface YearBirthInfo {
  year: number;
  rank: number;
  occurrences: number;
}

export interface NameTrendAnalysis {
  name: string;
  gender: Gender;
  points: TrendPoint[];
  peakYear: number | null;
  peakRank: number | null;
  birthYearRank: number | null;
  birthYearBirths: number | null;
  firstYear: number | null;
  lastYear: number | null;
  periodsOnChart: number;
  eraTag: EraTagId;
  color: string;
}

export interface ShareParams {
  names: string[];
  year: number | null;
  gender: CompareGender;
}

export const MIN_COMPARE = 2;
export const MAX_COMPARE = 6;

export const COMPARE_COLORS = [
  '#245b43', // deep forest green
  '#c05a2b', // warm terracotta
  '#2d5f8a', // slate indigo
  '#9a6f1f', // antique ochre
  '#7c3f63', // plum berry
  '#3a7a78', // muted teal
] as const;

export const COMPARE_PRESETS = [
  { id: 'classic-boys', names: ['Oliver', 'Liam', 'Noah'] },
  { id: 'classic-girls', names: ['Emma', 'Charlotte', 'Sophia'] },
  { id: 'eras', names: ['Mary', 'Jennifer', 'Olivia', 'Liam'] },
] as const;

const VALID_NAME_RE = /^[A-Za-z][A-Za-z'-]{0,29}$/;

export function normalizeName(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || !VALID_NAME_RE.test(trimmed)) return null;
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
}

export function normalizeCompareNames(names: Iterable<string>, max = MAX_COMPARE): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of names) {
    const clean = normalizeName(raw);
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(clean);
    if (result.length >= max) break;
  }
  return result;
}

export function buildShareUrl(
  baseHref: string,
  params: { names: string[]; year: number; gender?: CompareGender }
): string {
  const url = new URL(baseHref);
  const cleanNames = normalizeCompareNames(params.names, MAX_COMPARE);
  url.search = '';
  if (cleanNames.length) {
    url.searchParams.set('compare', cleanNames.join(','));
    if (Number.isInteger(params.year)) {
      url.searchParams.set('year', String(params.year));
    }
    if (params.gender && params.gender !== 'auto') {
      url.searchParams.set('gender', params.gender);
    }
  }
  url.hash = '#/compare';
  return url.toString();
}

export function parseShareParams(
  search: string,
  yearRange: [number, number] = [1880, 2025]
): ShareParams | null {
  const sp = new URLSearchParams(search);
  const rawCompare = sp.get('compare');
  if (!rawCompare) return null;
  const names = normalizeCompareNames(rawCompare.split(','), MAX_COMPARE);
  if (!names.length) return null;

  let year: number | null = null;
  const rawYear = sp.get('year');
  if (rawYear && /^\d{4}$/.test(rawYear.trim())) {
    const parsed = Number(rawYear.trim());
    if (parsed >= yearRange[0] && parsed <= yearRange[1]) {
      year = parsed;
    }
  }

  const rawGender = sp.get('gender')?.trim().toLowerCase();
  const gender: CompareGender =
    rawGender === 'male' || rawGender === 'female' ? rawGender : 'auto';

  return { names, year, gender };
}

function findEntry(
  table: Record<string, number[]>,
  name: string
): { canonical: string; packed: number[] } | null {
  if (table[name]) return { canonical: name, packed: table[name] };
  const lower = name.toLowerCase();
  for (const key of Object.keys(table)) {
    if (key.toLowerCase() === lower) return { canonical: key, packed: table[key] };
  }
  return null;
}

function unpack(packed: number[], years: number[]): TrendPoint[] {
  const points: TrendPoint[] = [];
  for (let i = 0; i + 1 < packed.length; i += 2) {
    const year = years[packed[i]];
    const rank = packed[i + 1];
    if (year !== undefined && Number.isInteger(rank) && rank > 0) {
      points.push({ year, rank });
    }
  }
  return points;
}

export function resolveNameGender(
  name: string,
  preferred: CompareGender,
  dataset: TrendDataset,
  shortlistGender?: Gender
): Gender {
  if (preferred === 'male' || preferred === 'female') return preferred;
  const m = findEntry(dataset.male, name);
  const f = findEntry(dataset.female, name);
  if (shortlistGender === 'male' && m) return 'male';
  if (shortlistGender === 'female' && f) return 'female';
  if (m && !f) return 'male';
  if (f && !m) return 'female';
  if (m && f) {
    const mCount = m.packed.length / 2;
    const fCount = f.packed.length / 2;
    if (mCount !== fCount) return mCount > fCount ? 'male' : 'female';
    let mBest = Infinity;
    for (let i = 1; i < m.packed.length; i += 2) mBest = Math.min(mBest, m.packed[i]);
    let fBest = Infinity;
    for (let i = 1; i < f.packed.length; i += 2) fBest = Math.min(fBest, f.packed[i]);
    return mBest <= fBest ? 'male' : 'female';
  }
  return shortlistGender ?? 'male';
}

export function extractTrendPoints(
  name: string,
  gender: Gender,
  dataset: TrendDataset,
  exactBirthYear?: YearBirthInfo | null
): { canonical: string; points: TrendPoint[] } {
  const entry = findEntry(dataset[gender], name);
  const canonical = entry?.canonical ?? normalizeName(name) ?? name;
  const points = entry ? unpack(entry.packed, dataset.years) : [];

  if (exactBirthYear && exactBirthYear.rank > 0) {
    const idx = points.findIndex(p => p.year === exactBirthYear.year);
    if (idx >= 0) {
      points[idx] = { year: exactBirthYear.year, rank: exactBirthYear.rank };
    } else {
      points.push({ year: exactBirthYear.year, rank: exactBirthYear.rank });
      points.sort((a, b) => a.year - b.year);
    }
  }

  return { canonical, points };
}

export function classifyEraTag(points: TrendPoint[], totalSampleYears = 30): EraTagId {
  if (!points.length) return 'rare';

  let peak = points[0];
  for (const p of points) {
    if (p.rank < peak.rank || (p.rank === peak.rank && p.year > peak.year)) {
      peak = p;
    }
  }

  const coverage = points.length / Math.max(1, totalSampleYears);
  const top250Count = points.filter(p => p.rank <= 250).length;
  const recentPts = points.filter(p => p.year >= 2005);
  const earlyPts = points.filter(p => p.year <= 1950);

  if (points.length <= 3 && peak.rank > 300) {
    return 'rare';
  }

  const recentAvg = recentPts.length
    ? recentPts.reduce((sum, p) => sum + p.rank, 0) / recentPts.length
    : 1001;

  // Classic evergreen: charted across 75%+ of SSA history AND still strong in recent decades
  if (coverage >= 0.75 && top250Count >= 12 && recentPts.length >= 3 && recentAvg <= 250) {
    return 'timeless';
  }

  // Rising in recent decades: peaked 2005+ and was absent or much lower before 1990
  if (peak.year >= 2005) {
    const pre1990 = points.filter(p => p.year <= 1990);
    const preAvg = pre1990.length
      ? pre1990.reduce((sum, p) => sum + p.rank, 0) / pre1990.length
      : 1001;

    if (earlyPts.length <= 4 || preAvg - recentAvg >= 180) {
      return 'rising';
    }
  }

  // Vintage: peaked in 1955 or earlier
  if (peak.year <= 1955) {
    return 'vintage';
  }

  // Era Peak: distinctive mid/late-20th century wave (1956–2004)
  return 'era-peak';
}

export function analyzeNameTrend(options: {
  name: string;
  colorIndex: number;
  preferredGender: CompareGender;
  dataset: TrendDataset;
  birthYear: number;
  shortlistGender?: Gender;
  exactBirthYear?: YearBirthInfo | null;
}): NameTrendAnalysis {
  const { name, colorIndex, preferredGender, dataset, shortlistGender, exactBirthYear } = options;
  const gender = resolveNameGender(name, preferredGender, dataset, shortlistGender);
  const { canonical, points } = extractTrendPoints(name, gender, dataset, exactBirthYear);

  let peak: TrendPoint | null = null;
  for (const p of points) {
    if (!peak || p.rank < peak.rank || (p.rank === peak.rank && p.year > peak.year)) {
      peak = p;
    }
  }

  const firstYear = points.length ? points[0].year : null;
  const lastYear = points.length ? points[points.length - 1].year : null;
  const eraTag = classifyEraTag(points, dataset.years.length);

  return {
    name: canonical,
    gender,
    points,
    peakYear: peak?.year ?? null,
    peakRank: peak?.rank ?? null,
    birthYearRank: exactBirthYear?.rank ?? null,
    birthYearBirths: exactBirthYear?.occurrences ?? null,
    firstYear,
    lastYear,
    periodsOnChart: points.length,
    eraTag,
    color: COMPARE_COLORS[colorIndex % COMPARE_COLORS.length],
  };
}

/**
 * Maps rank 1..1000 to normalized Y in [0, 1], where 0 = top (#1) and 1 = bottom (#1000).
 * Uses a log scale so top-100 differences stay clear while preserving visibility down to #1000.
 */
export function rankToNormalizedY(rank: number): number {
  const clamped = Math.max(1, Math.min(1000, rank));
  return Math.log10(clamped) / 3;
}

/**
 * Splits a trend series into continuous segments whenever consecutive points are > 15 years apart
 * (meaning the name left the SSA Top 1000 in between) so the chart never fabricates missing data.
 */
export function splitTrendSegments(points: TrendPoint[], maxGapYears = 15): TrendPoint[][] {
  if (!points.length) return [];
  const segments: TrendPoint[][] = [[points[0]]];
  for (let i = 1; i < points.length; i++) {
    if (points[i].year - points[i - 1].year > maxGapYears) {
      segments.push([points[i]]);
    } else {
      segments[segments.length - 1].push(points[i]);
    }
  }
  return segments;
}

export function getRankAtYear(points: TrendPoint[], year: number): number | null {
  const exact = points.find(p => p.year === year);
  return exact ? exact.rank : null;
}
