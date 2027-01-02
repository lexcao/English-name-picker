export const UNISEX_MIN_MINORITY = 0.15;
export type Row = { name: string; gender: 'male' | 'female'; occurrences: number; rank: number };
type Dataset = { years: number[]; male: Record<string, number[]>; female: Record<string, number[]> };
type Label = 'unisex' | 'mostly-male' | 'mostly-female' | 'male-only' | 'female-only' | 'unrecorded' | 'absent-year';
export type Split = { maleCount: number | null; femaleCount: number | null; totalCount: number | null; malePct: number | null; femalePct: number | null; label: Label; isUnisex: boolean; basis: 'counts' | 'rank-estimate'; year?: number; historical?: Split };
export function computeGenderSplitFromCounts(maleCount: number | null, femaleCount: number | null): Split {
  const totalCount = maleCount !== null && femaleCount !== null ? maleCount + femaleCount : null;
  let malePct: number | null = null, femalePct: number | null = null;
  let label: Label = 'unrecorded';
  if (totalCount !== null && totalCount > 0) {
    malePct = Math.round(maleCount! / totalCount * 100);
    if (maleCount! > 0 && femaleCount! > 0) malePct = Math.max(1, Math.min(99, malePct));
    femalePct = 100 - malePct;
    label = Math.min(maleCount!, femaleCount!) / totalCount >= UNISEX_MIN_MINORITY ? 'unisex' : maleCount! > femaleCount! ? 'mostly-male' : 'mostly-female';
  } else if (totalCount === null) label = maleCount !== null ? 'male-only' : femaleCount !== null ? 'female-only' : 'unrecorded';
  return { maleCount, femaleCount, totalCount, malePct, femalePct, label, isUnisex: label === 'unisex', basis: 'counts' };
}
export function buildUnisexList(maleEntries: Row[], femaleEntries: Row[], options: { minMinority?: number } = {}) {
  const female = new Map(femaleEntries.map(r => [r.name.toLowerCase(), r]));
  return maleEntries.flatMap(m => { const f = female.get(m.name.toLowerCase()); if (!f || m.occurrences + f.occurrences <= 0 || Math.min(m.occurrences, f.occurrences) / (m.occurrences + f.occurrences) < (options.minMinority ?? UNISEX_MIN_MINORITY)) return []; const split = computeGenderSplitFromCounts(m.occurrences, f.occurrences); return [{ name: m.name, gender: (m.occurrences >= f.occurrences ? 'male' : 'female') as Row['gender'], occurrences: m.occurrences + f.occurrences, rank: 0, maleRank: m.rank, femaleRank: f.rank, maleCount: m.occurrences, femaleCount: f.occurrences, malePct: split.malePct!, femalePct: split.femalePct! }]; }).sort((a,b) => 2 * Math.min(b.maleCount,b.femaleCount) - 2 * Math.min(a.maleCount,a.femaleCount) || b.occurrences - a.occurrences || a.name.localeCompare(b.name)).map((r,i) => ({...r, rank:i+1}));
}
export function computeGenderSplitFromTrend(name: string, dataset: Dataset): Split | null {
  const weight = (chart: Record<string, number[]>) => { const key = Object.keys(chart).find(k => k.toLowerCase() === name.toLowerCase()); if (!key) return null; const values = chart[key]; let sum = 0; for (let i=1; i<values.length; i+=2) sum += 1001-values[i]; return sum || null; };
  const male = weight(dataset.male), female = weight(dataset.female); if (male === null && female === null) return null;
  return {...computeGenderSplitFromCounts(male,female), basis:'rank-estimate'};
}
export function resolveGenderSplit({name, year, birth, dataset}: {name:string; year?:number | null; birth?:{male: Row[]; female: Row[]} | null; dataset:Dataset | null}): Split {
  const historical = dataset ? computeGenderSplitFromTrend(name,dataset) : null;
  if (year != null && birth) {
    const find = (rows: Row[]) => rows.find(r => r.name.toLowerCase() === name.toLowerCase())?.occurrences ?? null;
    const split = computeGenderSplitFromCounts(find(birth.male),find(birth.female));
    if (split.label === 'unrecorded' && historical) return {...split, label:'absent-year', year, historical};
    return {...split, year};
  }
  return historical ?? {...computeGenderSplitFromCounts(null,null), basis:'rank-estimate'};
}
export function renderGenderSplit(split: Split, locale:'zh'|'en'): string {
  const zh = locale === 'zh', labels: Record<Label,string> = zh ? {unisex:'中性','mostly-male':'偏男','mostly-female':'偏女','male-only':'仅见于男性榜','female-only':'仅见于女性榜',unrecorded:'未收录','absent-year':'未上榜'} : {unisex:'Unisex','mostly-male':'Mostly male','mostly-female':'Mostly female','male-only':'Only on male charts','female-only':'Only on female charts',unrecorded:'Unrecorded','absent-year':'Outside the charts'};
  if (split.label === 'absent-year') return `<div class="gender-split"><p>${zh ? `${split.year} 年未进入男女前 1000 名` : `Outside both top 1,000 charts in ${split.year}`}</p>${split.historical ? renderGenderSplit(split.historical,locale) : ''}</div>`;
  if (split.label === 'unrecorded') return `<div class="gender-split"><p>${zh ? '美国 SSA 历年热门榜未收录该拼写' : 'This spelling is not recorded in the historical SSA popular name charts'}</p></div>`;
  const only = split.label === 'male-only' || split.label === 'female-only';
  let note = split.basis === 'rank-estimate' ? (zh ? '按历年 SSA 排名估算（非出生人数）' : 'Estimated from SSA ranks across sampled years (not birth counts)') : (zh ? `${split.year} 年 SSA 出生人数` : `${split.year} SSA births`);
  if (only) { const male = split.label === 'male-only'; note = split.basis === 'counts' ? (zh ? `仅见于 ${split.year} 年${male?'男性':'女性'}榜；${male?'女性':'男性'}未进入该年前 1000 名` : `Only on the ${male?'male':'female'} chart in ${split.year}; outside the ${male?'female':'male'} top 1,000 that year`) : (zh ? `历年 SSA 采样仅见于${male?'男性':'女性'}榜` : `Only on the ${male?'male':'female'} charts in SSA samples`); }
  const description = split.malePct !== null ? `${zh?'男':'M'} ${split.malePct}% · ${zh?'女':'F'} ${split.femalePct}% · ${labels[split.label]}` : '';
  return `<div class="gender-split">${split.malePct !== null ? `<div class="gender-split-bar" role="img" aria-label="${description}"><span style="width:${split.malePct}%"></span><span style="width:${split.femalePct}%"></span></div>` : ''}<p>${description}</p><p class="muted gender-split-note">${note}</p></div>`;
}
