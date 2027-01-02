export type PopularityTier = 'all' | 'top' | 'common' | 'rare';

export function getPopularityTier(rank: number): Exclude<PopularityTier, 'all'> | null {
  if (!Number.isInteger(rank) || rank < 1 || rank > 1000) return null;
  return rank <= 100 ? 'top' : rank <= 300 ? 'common' : 'rare';
}

export function matchesPopularityTier(rank: number, tier: PopularityTier): boolean {
  const actual = getPopularityTier(rank);
  return actual !== null && (tier === 'all' || tier === actual);
}

export function effectiveSsaRank(entry: { rank: number; maleRank?: number; femaleRank?: number }, unisex = false): number {
  return unisex ? Math.min(entry.maleRank ?? NaN, entry.femaleRank ?? NaN) : entry.rank;
}
