import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const dataDir = fileURLToPath(new URL('../public/data/', import.meta.url));
const meta = JSON.parse(await readFile(resolve(dataDir, 'meta.json'), 'utf8'));
const [startYear, endYear] = meta.years;

const sampleYears = [];
for (let y = startYear; y <= endYear; y += 5) sampleYears.push(y);
if (sampleYears.at(-1) !== endYear) sampleYears.push(endYear);

const male = {};
const female = {};

for (let yi = 0; yi < sampleYears.length; yi++) {
  const year = sampleYears[yi];
  for (const [gender, target] of [['male', male], ['female', female]]) {
    const rows = JSON.parse(await readFile(resolve(dataDir, `${year}-${gender}.json`), 'utf8'));
    for (const row of rows) {
      if (!target[row.name]) target[row.name] = [];
      target[row.name].push(yi, row.rank);
    }
  }
}

const output = resolve(dataDir, 'trends.json');
await writeFile(output, JSON.stringify({ years: sampleYears, male, female }));
console.log(`Generated trends.json (${sampleYears.length} sample years, ${Object.keys(male).length} male, ${Object.keys(female).length} female names)`);
