import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setDictionary } from '../src/phonetic.ts';
import { buildUnisexList } from '../src/unisex.ts';
import { assessPronunciation } from '../src/pronunciation.ts';
import { assignBatch, parseRoster, conflict, reassignUnlocked, swapRow, toCSV, toTSV } from '../src/batch-assign.ts';
import { buildPages } from '../scripts/build-pages.mjs';
setDictionary(await readFile('src/pinyin-dict.txt','utf8'));
const male=JSON.parse(await readFile('public/data/2025-male.json','utf8')), female=JSON.parse(await readFile('public/data/2025-female.json','utf8'));
const pools={male,female,unisex:buildUnisexList(male,female)};
const options={defaultGender:'male' as const,easy:true,popularity:'all' as const};
function unique(rows:ReturnType<typeof assignBatch>){for(let i=0;i<rows.length;i++)for(let j=0;j<i;j++)if(rows[i].assigned&&rows[j].assigned)assert.equal(conflict(rows[i].assigned!,rows[j].assigned!),null);}
test('roster parsing, limits and gender aliases',()=>{const p=parseRoster('林晨,男,William\n\n林晨\tF\tEmma\n学生 1，neutral\n周明 Steven M\n'+Array.from({length:60},(_,i)=>`学生 ${i+2} ${['boy','girl','unisex'][i%3]}`).join('\n'));assert.equal(p.members.length,60);assert.equal(p.truncated,4);assert.equal(p.members[1].line,3);assert.equal(p.members[2].name,'学生 1');assert.equal(p.members[3].gender,'male');assert.equal(p.members[3].existing,'Steven');});
test('40 and 60 assignments are deterministic and conflict free',()=>{for(const n of [40,60]){const members=parseRoster(Array.from({length:n},(_,i)=>`学生 ${i+1}`).join('\n')).members;const start=performance.now();const rows=assignBatch(members,pools,options);assert.ok(performance.now()-start<2000);assert.equal(rows.filter(r=>r.assigned).length,n);unique(rows);assert.deepEqual(rows,assignBatch(members,pools,options));}});
test('existing conflicts, locks, swaps and snapshot undo',()=>{const members=parseRoster('林晨 William\n周明 Bill\n陈思 Stephen\n王雨 Steven\n李娜\n学生 1').members;let rows=assignBatch(members,pools,options);assert.equal(rows[0].assigned,'William');assert.equal(rows[0].conflicts[0].reason,'nickname');assert.equal(rows[2].conflicts[0].reason,'spelling');rows[4].locked=true;const saved=structuredClone(rows);rows=reassignUnlocked(rows,pools,{...options,seed:1});assert.equal(rows[4].assigned,saved[4].assigned);const before=structuredClone(rows);rows=swapRow(rows,5,pools,options);assert.notEqual(rows[5].assigned,before[5].assigned);assert.ok(rows.every((r,i)=>i===5||r.assigned===before[i].assigned));assert.deepEqual(structuredClone(saved),saved);});
test('filters, shortages and exports',()=>{const members=parseRoster('学生 1\n学生 2\n学生 3').members;const rows=assignBatch(members,pools,{...options,popularity:'top'});for(const r of rows){assert.ok(r.rank!<=100);assert.equal(assessPronunciation(r.assigned!).level,'easy');}const short=assignBatch(members,{male:male.slice(0,1),female:[],unisex:[]},{...options,easy:false});assert.equal(short.filter(r=>r.insufficient).length,2);unique(short);const dangerous=[{...rows[0],name:' =SUM(1,2)"',assigned:'@test'}];assert.ok(toCSV(dangerous).startsWith('\uFEFF'));assert.match(toCSV(dangerous),/"' =SUM\(1,2\)"""/);assert.match(toTSV(dangerous),/'@test/);});
test('landing page and static baseline',async()=>{const dir=await mkdtemp(join(tmpdir(),'batch-pages-'));try{await buildPages(dir);assert.deepEqual(await readFile(join(dir,'names/boys/index.html')),await readFile('/workspace/english-name-batch-verify/baseline-boys.html'));assert.match(await readFile(join(dir,'class-names/index.html'),'utf8'),/\.\.\/#\/batch/);const map=await readFile(join(dir,'sitemap.xml'),'utf8');assert.match(map,/class-names\//);assert.equal((map.match(/<loc>/g)??[]).length,111);}finally{await rm(dir,{recursive:true,force:true});}});

test('mixed 40-person roster has ranked existing names and conflict-free alternatives',()=>{
 const lines=Array.from({length:40},(_,i)=>i===0?'林晨 女 Emma':i===1?'林晨 男':`学生 ${i+1} ${i%2?'男':'女'}`);
 lines.splice(4,0,'');
 const members=parseRoster(lines.join('\n')).members;
 assert.equal(members.length,40); assert.equal(members[1].name,members[0].name);
 const rows=assignBatch(members,pools,options);
 assert.equal(rows[0].rank,female.find((r:{name:string})=>r.name==='Emma').rank);
 unique(rows);
 for(const [i,r] of rows.entries()){
  if(!r.existing){assert.notEqual(assessPronunciation(r.assigned!).level,'hard'); assert.ok(r.alternatives.length>=2 && r.alternatives.length<=3);
   for(const a of r.alternatives){assert.notEqual(assessPronunciation(a).level,'hard'); for(const [j,other] of rows.entries()) if(i!==j && other.assigned) assert.equal(conflict(a,other.assigned),null);}
  }
 }
});
