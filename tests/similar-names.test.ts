import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { parseSeedInput, buildSimilarHash, parseSimilarHash, recommendSimilar, type SimilarState } from '../src/similar-names.ts';
import { assessPronunciation } from '../src/pronunciation.ts';
import { effectiveSsaRank, matchesPopularityTier } from '../src/popularity.ts';
const read=(path:string)=>JSON.parse(readFileSync(new URL('../public/data/'+path,import.meta.url),'utf8'));
const trends=read('trends.json'), birth={male:read('2025-male.json'),female:read('2025-female.json')};
const state:SimilarState={names:['Clara','Nora','Iris'],year:2025,gender:'all',letter:'',easy:false,pop:'all'};
test('parse seeds and share parameters safely',()=>{
 assert.deepEqual(parseSeedInput('clara，NORA、iris; clara\n42'),{names:['Clara','Nora','Iris'],invalid:['42'],truncated:false});
 assert.equal(parseSeedInput('A B C D E F G').truncated,true);
 assert.deepEqual(parseSimilarHash(buildSimilarHash(state),[1880,2025]),state);
 const parsed=parseSimilarHash('#/similar?names=Clara,123&year=9999&gender=bad&letter=%3C&easy=bad&pop=bad',[1880,2025]);
 assert.deepEqual(parsed,{...state,names:['Clara']});
});
test('stable, explainable results and missing references',()=>{
 for(const names of [['Clara'],state.names]) {const s={...state,names}; const a=recommendSimilar(s,trends,birth); assert.deepEqual(a,recommendSimilar(s,trends,birth)); assert.ok(a.results.length); assert.ok(a.results.every(x=>x.closest&&x.reasons.length));}
 const mixed=recommendSimilar({...state,names:['Clara','Zzzzzzzzz']},trends,birth); assert.deepEqual(mixed.missing,['Zzzzzzzzz']); assert.ok(mixed.results.length);
 const missing=recommendSimilar({...state,names:['Zzzzzzzzz']},trends,birth); assert.equal(missing.results.length,0); assert.deepEqual(missing.missing,['Zzzzzzzzz']);
});
test('excludes spelling variants and known nicknames',()=>{
 for(const [seed, excluded] of [['Caitlyn',['Caitlyn','Caitlin','Kaitlyn']],['William',['William','Will','Bill','Liam']]] as const) {
 const results=recommendSimilar({...state,names:[seed]},trends,birth).results; assert.ok(results.length); assert.ok(results.every(x=>!excluded.includes(x.person.name as never)));
 }
});
test('combined filters are respected and dislikes can be reversed',()=>{
 const filtered=recommendSimilar({...state,gender:'female',letter:'A',easy:true,pop:'common'},trends,birth).results;
 assert.ok(filtered.length); assert.ok(filtered.every(x=>x.person.gender==='female'&&x.person.name.startsWith('A')&&assessPronunciation(x.person.name).level==='easy'&&matchesPopularityTier(effectiveSsaRank(x.person),'common')));
 const unisex=recommendSimilar({...state,gender:'unisex',pop:'top'},trends,birth).results; assert.ok(unisex.every(x=>matchesPopularityTier(effectiveSsaRank(x.person,true),'top')));
 const before=recommendSimilar(state,trends,birth); const name=before.results[0].person.name; const after=recommendSimilar(state,trends,birth,[name]); assert.ok(after.results.every(x=>x.person.name!==name)); assert.deepEqual(recommendSimilar(state,trends,birth,[]),before);
});
test('dislikes lower a similar candidate and undo restores its score',()=>{
 const base=recommendSimilar(state,trends,birth).results;
 let found=false;
 for(const disliked of base.slice(0,20)) {
  const after=recommendSimilar(state,trends,birth,[disliked.person.name]).results;
  const lowered=base.find(x=>after.some(y=>y.person.name===x.person.name && y.score<x.score));
  if(lowered) {
   assert.equal(recommendSimilar(state,trends,birth,[]).results.find(x=>x.person.name===lowered.person.name)?.score,lowered.score);
   found=true; break;
  }
 }
 assert.ok(found,'a highly similar candidate is downweighted');
});
test('optional meanings boost only pairs with matching data',()=>{
 const s={...state,names:['Clara']};
 const base=recommendSimilar(s,trends,birth).results;
 const candidate=base[0];
 const entries=[{name:'Clara',origin:'Latin',keywords:['bright']},{name:candidate.person.name.toUpperCase(),origin:'Latin',keywords:['bright']}];
 const one=recommendSimilar(s,trends,birth,[],entries.slice(0,1)).results.find(x=>x.person.name===candidate.person.name)!;
 const both=recommendSimilar(s,trends,birth,[],entries).results.find(x=>x.person.name===candidate.person.name)!;
 assert.equal(one.score,candidate.score);
 assert.ok(Math.abs(both.score-candidate.score-.04)<1e-9);
 assert.ok(both.reasons.some(r=>r.zh==='词源同为 Latin'));
 assert.ok(base.some(x=>x.person.name!==candidate.person.name && recommendSimilar(s,trends,birth,[],entries).results.some(y=>y.person.name===x.person.name)));
});
test('share parsing does not access storage and closest is always a reference',()=>{
 const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw new Error('storage accessed');}});
 try { assert.deepEqual(parseSimilarHash(buildSimilarHash(state),[1880,2025]),state); }
 finally { if(old) Object.defineProperty(globalThis,'localStorage',old); else Reflect.deleteProperty(globalThis,'localStorage'); }
 const names=['Clara','Nora','Iris','Alice','Emma'];
 for(let n=2;n<=5;n++) {const seeds=names.slice(0,n); const results=recommendSimilar({...state,names:seeds},trends,birth).results; assert.ok(results.length); assert.ok(results.every(x=>seeds.includes(x.closest)));}
});
test('era reasons use the audit primary-gender center',()=>{
 const results=recommendSimilar({...state,names:['Clara']},trends,birth).results;
 assert.ok(results.some(x=>x.reasons.some(r=>r.zh.includes('1947'))));
});
