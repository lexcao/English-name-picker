import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildUnisexList, computeGenderSplitFromCounts, computeGenderSplitFromTrend, resolveGenderSplit, renderGenderSplit, type Row } from '../src/unisex.ts';
const read = (path: string) => JSON.parse(readFileSync(path, 'utf8'));
const data = (year: number, gender: string): Row[] => read(`public/data/${year}-${gender}.json`);
test('real annual lists preserve counts, percentages, and balanced popularity order', () => {
  for (const year of [1995, 2025]) {
    const male = data(year,'male'), female = data(year,'female'), list = buildUnisexList(male,female);
    for (const name of ['Jordan','Riley','Avery','Taylor','Quinn']) {
      const row = list.find(r => r.name === name)!;
      assert.ok(row, `${year} ${name}`);
      const m = male.find(r => r.name === name)!.occurrences, f = female.find(r => r.name === name)!.occurrences;
      assert.equal(row.malePct, Math.round(m/(m+f)*100)); assert.equal(row.femalePct + row.malePct, 100);
    }
    assert.ok(!list.some(r => ['Liam','Olivia'].includes(r.name)));
    assert.ok(list.every((r,i) => i === 0 || 2 * Math.min(list[i-1].maleCount,list[i-1].femaleCount) >= 2 * Math.min(r.maleCount,r.femaleCount)));
  }
  assert.ok(!buildUnisexList(data(1995,'male'),data(1995,'female')).some(r => r.name === 'Morgan'));
});
test('case insensitive intersection, threshold, ties and empty lists', () => {
 const row = (name:string, gender:Row['gender'], occurrences:number):Row => ({name,gender,occurrences,rank:1});
 const list = buildUnisexList([row('Alex','male',50),row('Blair','male',20)],[row('alex','female',50),row('BLAIR','female',20)]);
 assert.deepEqual(list.map(r => [r.name,r.rank,r.gender]), [['Alex',1,'male'],['Blair',2,'male']]);
 assert.deepEqual(buildUnisexList([row('Alex','male',50)],[]),[]);
 assert.equal(buildUnisexList([row('Alex','male',85)],[row('alex','female',15)]).length,1);
});
test('count splits handle boundaries and missing records', () => {
 for (const [m,f,label] of [[50,50,'unisex'],[80,20,'unisex'],[85,15,'unisex'],[86,14,'mostly-male'],[14,86,'mostly-female'],[1,null,'male-only'],[null,1,'female-only'],[null,null,'unrecorded'],[0,0,'unrecorded']] as const) {
   const s=computeGenderSplitFromCounts(m,f); assert.equal(s.label,label); if (s.malePct !== null) assert.equal(s.malePct+s.femalePct!,100);
 }
 assert.equal(computeGenderSplitFromCounts(1,9999).malePct,1);
 assert.equal(computeGenderSplitFromCounts(null,20).malePct,null);
});
test('historical estimates and absent years remain distinct', () => {
 const trends=read('public/data/trends.json');
 const split=computeGenderSplitFromTrend('jOrDaN',trends)!; assert.equal(split.basis,'rank-estimate'); assert.ok(split.malePct !== null);
 assert.equal(computeGenderSplitFromTrend('Zephyria',trends),null);
 assert.equal(resolveGenderSplit({name:'Zephyria',dataset:trends}).label,'unrecorded');
 const absent=resolveGenderSplit({name:'Jordan',year:2025,birth:{male:[],female:[]},dataset:trends});
 assert.equal(absent.label,'absent-year'); assert.equal(absent.historical?.basis,'rank-estimate');
 const only=resolveGenderSplit({name:'Jordan',year:2025,birth:{male:data(2025,'male'),female:[]},dataset:trends});
 assert.equal(only.label,'male-only'); assert.doesNotMatch(renderGenderSplit(only,'en'),/gender-split-bar/);
});
