import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { analyzeAudit, generationGap, parseAuditHash, buildAuditHash, summarizeBirthYear } from '../src/audit.ts';
import { lookupSpellingVariants, lookupPitfalls } from '../src/audit-notes.ts';
const data = { years:[1990,1995,2000], male:{ Alex:[0,101,1,1,2,1], Sarah:[0,10] }, female:{ Alex:[0,501,2,201], Sara:[0,500] } };
test('peak, decade, weighted center and combined genders', () => {
 const a=analyzeAudit('Alex',data);
 assert.equal(a.male.peakYear,2000); assert.equal(a.male.peakDecade,2000); assert.equal(a.male.centerYear,1995);
 assert.equal(a.combined.centerYear,1995); assert.deepEqual(a.recordedGenders,['male','female']);
});
test('unrecorded names do not invent dates', () => { const a=analyzeAudit('Unknown',data); assert.equal(a.ssaStatus,'unrecorded'); assert.equal(a.combined.centerYear,null); assert.equal(a.combined.peakYear,null); });
test('generation gap boundaries', () => {
 for (const [diff,level] of [[6,'same'],[-6,'same'],[7,'slightly-older'],[-7,'slightly-younger'],[15,'slightly-older'],[-15,'slightly-younger'],[16,'older'],[-16,'younger']] as const) assert.equal(generationGap(2000+diff,2000).level,level);
});
test('variants and pitfalls normalize input', () => { const v=lookupSpellingVariants(' sArA ',data)!; assert.ok(v.variants.includes('Sarah')); assert.equal(v.mostCommon,'Sarah'); assert.equal(lookupSpellingVariants('unknown',data),null); assert.deepEqual(lookupPitfalls(' cAnDy ').map(p=>p.category),['sweet']); assert.deepEqual(lookupPitfalls('unknown'),[]); assert.ok(lookupPitfalls('coco').some(p=>p.category==='pet')); });
test('hash parsing and serialization', () => { const hash=buildAuditHash({name:' kevin ',year:1995,surname:' 陈 '}); assert.equal(hash,'#/audit?name=Kevin&year=1995&surname=%E9%99%88'); assert.deepEqual(parseAuditHash(hash),{isAudit:true,name:'Kevin',year:1995,surname:'陈'}); assert.equal(parseAuditHash('#/audit?name=1&year=9999').year,null); assert.equal(parseAuditHash('#/audit?name=1').name,''); assert.equal(buildAuditHash({}),'#/audit'); assert.equal(parseAuditHash('#/compare?name=Kevin').isAudit,false); });
test('birth year rows distinguish unranked', () => { const b=summarizeBirthYear([{name:'Alex',rank:42,occurrences:300}],[],'alex'); assert.equal(b.male.rank,42); assert.equal(b.male.occurrences,300); assert.equal(b.female.recorded,false); });
test('primary gender follows SSA popularity weight, not chart appearances', async () => {
  const { readFile } = await import('node:fs/promises');
  const real = JSON.parse(await readFile(new URL('../public/data/trends.json', import.meta.url), 'utf8'));
  const ashley = analyzeAudit('Ashley', real);
  assert.deepEqual(ashley.recordedGenders, ['male', 'female']);
  assert.equal(ashley.primaryGender, 'female');
  assert.equal(analyzeAudit('Kevin', real).primaryGender, 'male');
  assert.equal(analyzeAudit('Zephyria', real).primaryGender, null);
});
