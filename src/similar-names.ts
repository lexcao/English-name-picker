import { analyzeAudit } from './audit.ts';
import { countSyllables, endingFamily } from './sibling.ts';
import { assessPronunciation } from './pronunciation.ts';
import { buildUnisexList, type Row } from './unisex.ts';
import { effectiveSsaRank, matchesPopularityTier, type PopularityTier } from './popularity.ts';
import { SPELLING_GROUPS } from './audit-notes.ts';
import { lookupNicknames } from './nicknames.ts';
import type { TrendDataset } from './compare.ts';

export const SIMILAR_MAX_SEEDS = 6;
export type SimilarState = { names: string[]; year: number; gender: 'male'|'female'|'unisex'|'all'; letter: string; easy: boolean; pop: PopularityTier };
export function parseSeedInput(text: string) {
 const names: string[] = [], invalid: string[] = []; let truncated = false;
 for (const token of text.split(/[,，、;；\s]+/).filter(Boolean)) {
  if (!/^[a-z]+$/i.test(token)) { invalid.push(token); continue; }
  const name = token[0].toUpperCase() + token.slice(1).toLowerCase();
  if (names.includes(name)) continue;
  if (names.length === SIMILAR_MAX_SEEDS) truncated = true; else names.push(name);
 }
 return {names, invalid, truncated};
}
export function buildSimilarHash(s: SimilarState) {
 const q = new URLSearchParams(); if (s.names.length) q.set('names', s.names.join(',')); q.set('year', String(s.year)); q.set('gender', s.gender); if (s.letter) q.set('letter', s.letter); if (s.easy) q.set('easy','1'); if (s.pop !== 'all') q.set('pop',s.pop);
 return '#/similar?' + q.toString().replace(/%2C/gi, ',');
}
export function parseSimilarHash(hash: string, range: [number,number]): SimilarState {
 const q = new URLSearchParams(hash.split('?')[1] ?? ''), y = q.get('year') ?? '', g = q.get('gender') ?? '', l = q.get('letter') ?? '', p = q.get('pop') ?? '';
 return {names: parseSeedInput(q.get('names') ?? '').names, year: /^\d{4}$/.test(y) && +y >= range[0] && +y <= range[1] ? +y : Math.min(2025,range[1]), gender: (['male','female','unisex','all'].includes(g) ? g : 'all') as SimilarState['gender'], letter: /^[A-Z]$/.test(l) ? l : '', easy: q.get('easy') === '1', pop: (['top','common','rare'].includes(p) ? p : 'all') as PopularityTier};
}
type Person = Row & {maleRank?:number; femaleRank?:number};
export type MeaningEntry = {name:string; origin?:string; keywords?:string[]};
type Feature = {meaning?:MeaningEntry; name:string; center:number|null; curve:number[]; rank:number|null; syllables:number; ending:string; initial:string; pronunciation:string; tendency:string};
function features(name:string, data:TrendDataset, male:Map<string,Person>, female:Map<string,Person>, meanings:Map<string,MeaningEntry>): Feature | null {
 const key=name.toLowerCase(), m=male.get(key), f=female.get(key), curve=data.years.map(()=>0);
 const audit=analyzeAudit(name,data), profile=audit.primaryGender ? audit[audit.primaryGender] : audit.combined;
 for (const point of profile.points) { const i=data.years.indexOf(point.year); if(i>=0) curve[i]+=1001-point.rank; }
 const sum=curve.reduce((a,b)=>a+b,0); if (!sum && !m && !f) return null;
 const center=profile.centerYear;
 const total=(m?.occurrences ?? 0)+(f?.occurrences ?? 0);
 let tendency = m && f && total && Math.min(m.occurrences,f.occurrences)/total >= .15 ? 'unisex' : m || f ? (m && (!f || m.occurrences>=f.occurrences) ? 'male' : 'female') : '';
 if (!tendency) { const a=data.male[name]?.filter((_,i)=>i%2).reduce((x,r)=>x+1001-r,0) ?? 0, b=data.female[name]?.filter((_,i)=>i%2).reduce((x,r)=>x+1001-r,0) ?? 0; tendency=a&&b&&Math.min(a,b)/(a+b)>=.15?'unisex':a>=b?'male':'female'; }
 const ending=/(a|ah|ia|ie|y|ey)$/i.test(name)?'soft':/[nm]$/i.test(name)?'nasal':endingFamily(name);
 return {meaning:meanings.get(key),name,center,curve:curve.map(x=>sum?x/sum:0),rank:m&&f?Math.min(m.rank,f.rank):m?.rank??f?.rank??null,syllables:countSyllables(name),ending,initial:key[0],pronunciation:assessPronunciation(name).level,tendency};
}
type Reason={zh:string;en:string};
function similarity(a:Feature,b:Feature) {
 let score=0; const reasons:Reason[]=[];
 if(a.center!==null&&b.center!==null){ const d=Math.abs(a.center-b.center); score+=.25*Math.max(0,1-d/70); const overlap=a.curve.reduce((s,x,i)=>s+Math.min(x,b.curve[i]),0); score+=.15*overlap; if(d<=12) reasons.push({zh:`同年代感（中心年 ${a.center} / ${b.center}）`,en:`Similar era (centers ${a.center} / ${b.center})`}); }
 if(a.syllables===b.syllables){score+=.2; reasons.push({zh:`同为 ${a.syllables} 音节`,en:`Both ${a.syllables} syllables`});}
 if(a.ending===b.ending){score+=.15; reasons.push({zh:a.ending==='soft'?'柔和元音结尾':a.ending==='nasal'?'鼻音结尾':'结尾音相近',en:a.ending==='soft'?'Soft vowel ending':a.ending==='nasal'?'Nasal ending':'Similar ending'});}
 if(a.initial===b.initial){score+=.08; reasons.push({zh:`同为首字母 ${a.initial.toUpperCase()}`,en:`Both start with ${a.initial.toUpperCase()}`});}
 if(a.pronunciation===b.pronunciation){score+=.07; reasons.push({zh:a.pronunciation==='easy'?'都中文好读':'读音难度相近',en:a.pronunciation==='easy'?'Both easy for Chinese speakers':'Similar pronunciation difficulty'});}
 if(a.rank!==null&&b.rank!==null&&Math.abs(a.rank-b.rank)<=200){score+=.05;reasons.push({zh:'流行度相近',en:'Similar popularity'});}
 if(a.tendency===b.tendency){score+=.05;reasons.push({zh:a.tendency==='unisex'?'同为中性名倾向':a.tendency==='male'?'同为男名为主':'同为女名为主',en:a.tendency==='unisex'?'Both lean unisex':a.tendency==='male'?'Both mostly male':'Both mostly female'});}
 if(a.meaning && b.meaning) {
  const origin=a.meaning.origin?.trim(), otherOrigin=b.meaning.origin?.trim();
  const keyword=a.meaning.keywords?.find(k=>b.meaning!.keywords?.some(x=>x.toLowerCase()===k.toLowerCase()));
  if(origin && otherOrigin && origin.toLowerCase()===otherOrigin.toLowerCase()) {score+=.04; reasons.push({zh:`词源同为 ${origin}`,en:`Both have ${origin} origins`});}
  else if(keyword) {score+=.04; reasons.push({zh:'寓意关键词相近',en:'Similar meaning keywords'});}
 }
 return {score,reasons};
}
export function recommendSimilar(state:SimilarState, data:TrendDataset, birth:{male:Person[];female:Person[]}, dislikes:string[] = [], meaningEntries:MeaningEntry[] = []) {
 const meanings=new Map(meaningEntries.map(x=>[x.name.toLowerCase(),x]));
 const male=new Map(birth.male.map(x=>[x.name.toLowerCase(),x])), female=new Map(birth.female.map(x=>[x.name.toLowerCase(),x]));
 const seeds=state.names.map(n=>features(n,data,male,female,meanings)); const missing=state.names.filter((_,i)=>!seeds[i]); const valid=seeds.filter((x):x is Feature=>!!x);
 const excluded=new Set(state.names.map(x=>x.toLowerCase()));
 for(const group of SPELLING_GROUPS) if(group.some(n=>excluded.has(n.toLowerCase()))) group.forEach(n=>excluded.add(n.toLowerCase()));
 const seedNick=new Set<string>(); for(const n of state.names){seedNick.add(n.toLowerCase()); (lookupNicknames(n)??[]).forEach(x=>seedNick.add(x.toLowerCase()));}
 const pool=state.gender==='unisex'?buildUnisexList(birth.male,birth.female):state.gender==='male'?birth.male:state.gender==='female'?birth.female:[...birth.male,...birth.female].sort((a,b)=>a.rank-b.rank).filter((x,i,arr)=>arr.findIndex(y=>y.name.toLowerCase()===x.name.toLowerCase())===i);
 const disliked=new Set(dislikes.map(n=>n.toLowerCase())), dislikeFeatures=dislikes.map(n=>features(n,data,male,female,meanings)).filter((x):x is Feature=>!!x);
 const results=pool.flatMap(person=>{const k=person.name.toLowerCase(), nick=lookupNicknames(person.name)??[]; if(!valid.length||excluded.has(k)||seedNick.has(k)||nick.some(n=>seedNick.has(n.toLowerCase()))||disliked.has(k)||state.letter&&!person.name.toUpperCase().startsWith(state.letter)||state.easy&&assessPronunciation(person.name).level!=='easy'||!matchesPopularityTier(effectiveSsaRank(person,state.gender==='unisex'),state.pop)) return [];
 const f=features(person.name,data,male,female,meanings)!; const matches=valid.map(seed=>({seed,...similarity(f,seed)})).sort((a,b)=>b.score-a.score||a.seed.name.localeCompare(b.seed.name)); if(!matches[0].reasons.length)return [];
 let score=matches[0].score*.9+(matches.reduce((s,x)=>s+x.score,0)/matches.length)*.1; if(dislikeFeatures.some(d=>similarity(f,d).score>=.85))score*=.85;
 return [{person,score,closest:matches[0].seed.name,reasons:matches[0].reasons}]; });
 results.sort((a,b)=>b.score-a.score||effectiveSsaRank(a.person,state.gender==='unisex')-effectiveSsaRank(b.person,state.gender==='unisex')||a.person.name.localeCompare(b.person.name)); return {results,missing};
}
