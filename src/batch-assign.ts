import { parseInput, recommend } from './phonetic.ts';
import { assessPronunciation } from './pronunciation.ts';
import { effectiveSsaRank, matchesPopularityTier, type PopularityTier } from './popularity.ts';
import { SPELLING_GROUPS } from './audit-notes.ts';
import { lookupNicknames } from './nicknames.ts';
export const BATCH_LIMIT = 60;
export type Gender = 'male'|'female'|'unisex';
export type Member = { name:string; line:number; gender?:Gender; existing?:string };
export type Row = { name:string; rank:number; occurrences:number; maleRank?:number; femaleRank?:number };
export type Pools = Record<Gender,Row[]>;
export type Options = { defaultGender:Gender; easy?:boolean; popularity:PopularityTier; seed?:number };
export type Result = Member & { gender:Gender; assigned?:string; rank?:number; locked?:boolean; insufficient?:boolean; relaxed?:boolean; conflicts:{line:number; reason:'duplicate'|'spelling'|'nickname'}[]; alternatives:string[] };
const genders:Record<string,Gender> = {男:'male',男生:'male',m:'male',boy:'male',male:'male',女:'female',女生:'female',f:'female',girl:'female',female:'female',中性:'unisex',u:'unisex',unisex:'unisex',neutral:'unisex'};
export function parseRoster(text:string) {
 const lines=text.split(/\r\n|\n|\r/).map((s,i)=>({s:s.trim(),line:i+1})).filter(x=>x.s);
 const members=lines.slice(0,BATCH_LIMIT).map(({s,line})=>{ const parts=s.split(/[\s,，]+/); let name=parts.shift()!; if (name==='学生' && /^\d+$/.test(parts[0]??'')) name += ' '+parts.shift(); let gender:Gender|undefined, existing:string|undefined; for(const p of parts) { const g=genders[p.toLowerCase()]; if(g && !gender) gender=g; else if(/^[a-z]+$/i.test(p) && !existing) existing=p; else name += ' '+p; } return {name,line,gender,existing}; });
 return {members,truncated:Math.max(0,lines.length-BATCH_LIMIT)};
}
const groups=SPELLING_GROUPS.map(g=>new Set(g.map(n=>n.toLowerCase())));
const labelCache=new Map<string,Set<string>>();
function labels(name:string){const key=name.toLowerCase(); let value=labelCache.get(key); if(!value){value=new Set([key,...(lookupNicknames(name)??[]).map(n=>n.toLowerCase())]);labelCache.set(key,value);}return value;}
export function conflict(a:string,b:string):'duplicate'|'spelling'|'nickname'|null { const x=a.toLowerCase(), y=b.toLowerCase(); if(x===y)return 'duplicate'; if(groups.some(g=>g.has(x)&&g.has(y)))return 'spelling'; const aLabels=labels(a); return [...labels(b)].some(n=>aLabels.has(n))?'nickname':null; }
const candidateCache=new WeakMap<Pools,Map<string,ReturnType<typeof computeCandidates>>>();
function candidates(member:Member,g:Gender,pools:Pools,o:Options,seed:number) { const parsed=parseInput(member.name); const key=[g,o.easy,o.popularity,seed,parsed&&!parsed.fallback&&!parsed.unknown?member.name:''].join('|'); let cache=candidateCache.get(pools); if(!cache){cache=new Map();candidateCache.set(pools,cache);} let result=cache.get(key); if(!result){result=computeCandidates(member,g,pools,o,seed);cache.set(key,result);} return result; }
function computeCandidates(member:Member,g:Gender,pools:Pools,o:Options,seed:number) { const eligible=pools[g].filter(r=>matchesPopularityTier(effectiveSsaRank(r,g==='unisex'),o.popularity) && (!o.easy || assessPronunciation(r.name).level!=='hard')); const parsed=parseInput(member.name); const ranked=parsed && !parsed.fallback && !parsed.unknown ? recommend(parsed,eligible).map(x=>({row:x.person,score:x.score})) : eligible.map(row=>({row,score:1000-row.rank})); return ranked.map((x,i)=>({...x, order:i, jitter: seed ? ((hash(x.row.name)+seed*2654435761)>>>0)%7 : 0})).sort((a,b)=> (o.easy!==false ? Number(assessPronunciation(a.row.name).level!=='easy')-Number(assessPronunciation(b.row.name).level!=='easy') : 0) || (Math.floor(a.order/8)-Math.floor(b.order/8)) || (a.jitter-b.jitter) || a.order-b.order); }
function hash(s:string){let n=0; for(const c of s)n=(n*31+c.charCodeAt(0))>>>0; return n;}
export function assignBatch(members:Member[],pools:Pools,options:Options,state?:{rows:Result[]}) : Result[] { const o={...options,easy:options.easy!==false}; const rows:Result[]=members.map((m,i)=>({...m,gender:m.gender??o.defaultGender,assigned:m.existing ?? (state?.rows[i]?.locked ? state.rows[i].assigned : undefined),locked:!!state?.rows[i]?.locked,rank:state?.rows[i]?.locked ? state.rows[i].rank : undefined,relaxed:state?.rows[i]?.locked ? state.rows[i].relaxed : undefined,conflicts:[],alternatives:[]}));
 for(const r of rows) if(r.existing){const found=pools[r.gender].find(x=>x.name.toLowerCase()===r.existing!.toLowerCase()); if(found) r.rank=effectiveSsaRank(found,r.gender==='unisex');}
 for(let i=0;i<rows.length;i++) for(let j=0;j<i;j++) if(rows[i].assigned&&rows[j].assigned){const reason=conflict(rows[i].assigned!,rows[j].assigned!); if(reason){rows[i].conflicts.push({line:rows[j].line,reason});rows[j].conflicts.push({line:rows[i].line,reason});}}
 for(let i=0;i<rows.length;i++){const r=rows[i]; if(r.assigned)continue; const used=rows.flatMap(x=>x.assigned?[x.assigned]:[]); const available=[]; for(const x of candidates(r,r.gender,pools,o,o.seed??0)){if(used.every(n=>!conflict(n,x.row.name))) available.push(x); if(available.length>=8) break;} const first=available[0]; if(!first){r.insufficient=true;continue;} const group=available.filter(x=>x.order<first.order+8 && (!o.easy || assessPronunciation(x.row.name).level===assessPronunciation(first.row.name).level)); const pick=group.find(x=>!used.some(n=>n[0].toLowerCase()===x.row.name[0].toLowerCase()))??first; r.assigned=pick.row.name;r.rank=effectiveSsaRank(pick.row,r.gender==='unisex');r.relaxed=o.easy&&assessPronunciation(pick.row.name).level==='moderate'; }
 return refreshAlternatives(rows,pools,o);
}
function refreshAlternatives(rows:Result[],pools:Pools,o:Options){return rows.map((r,i)=>{const alternatives:string[]=[]; if(!r.existing) for(const x of candidates(r,r.gender,pools,o,o.seed??0)){if(x.row.name.toLowerCase()!==r.assigned?.toLowerCase() && rows.every((other,j)=>i===j||!other.assigned||!conflict(other.assigned,x.row.name))) alternatives.push(x.row.name); if(alternatives.length===3) break;} return {...r,alternatives};});}
export function chooseAlternative(rows:Result[],index:number,name:string,pools:Pools,options:Options){const r=rows[index]; if(!r||r.existing||r.locked||!r.alternatives.includes(name)||rows.some((x,i)=>i!==index&&x.assigned&&conflict(x.assigned,name)))return rows; const found=pools[r.gender].find(x=>x.name===name); const next=rows.map((x,i)=>i===index?{...x,assigned:name,rank:found?effectiveSsaRank(found,r.gender==='unisex'):undefined,insufficient:false,relaxed:options.easy!==false&&assessPronunciation(name).level==='moderate'}:x); return refreshAlternatives(next,pools,{...options,easy:options.easy!==false});}
export function swapRow(rows:Result[],index:number,pools:Pools,options:Options){return rows[index]?.alternatives[0]?chooseAlternative(rows,index,rows[index].alternatives[0],pools,options):rows;}
export function reassignUnlocked(rows:Result[],pools:Pools,options:Options){return assignBatch(rows,pools,options,{rows});}
function safe(s:string){return /^[\t\r]/.test(s)||/^[\s]*[=+@-]/.test(s)?"'"+s:s;}
const cells=(rows:Result[])=>[['原名 / Original','英文名 / English name','性别 / Gender'],...rows.map(r=>[r.name,r.assigned??'',r.gender])];
export function toTSV(rows:Result[]){return cells(rows).map(row=>row.map(s=>safe(s).replace(/[\t\r\n]+/g,' ')).join('\t')).join('\n');}
export function toCSV(rows:Result[]){return '\uFEFF'+cells(rows).map(row=>row.map(s=>{s=safe(s);return /[",\r\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;}).join(',')).join('\r\n');}
