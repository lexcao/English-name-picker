import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { setDictionary, parseInput, splitPinyin, englishSyllables, recommend, score } from '../src/phonetic.ts';
setDictionary(readFileSync('src/pinyin-dict.txt','utf8'));
test('Chinese names and surname readings', () => {
    assert.equal(parseInput('浩然')?.pinyin,'hao ran');
    assert.equal(parseInput('思雨')?.pinyin,'si yu');
    assert.equal(parseInput('单嘉豪')?.pinyin,'shan jia hao');
    assert.equal(parseInput('曾子涵')?.pinyin,'zeng zi han');
    assert.equal(parseInput('陈浩然')?.syllables.map(s=>s.text).join(' '),'hao ran');
    assert.equal(parseInput('欧阳思雨')?.syllables.map(s=>s.text).join(' '),'si yu');
    assert.equal(parseInput('明')?.pinyin,'ming');
});
test('pinyin normalization, segmentation and input boundaries', () => {
    for (const text of ['haoran','hao ran','HAO RAN','hàorán','haoran1']) assert.equal(parseInput(text)?.pinyin,'hao ran');
    assert.equal(parseInput('lǜ')?.pinyin,'lv');
    assert.deepEqual(splitPinyin('jiahao'),['jia','hao']);
    assert.equal(splitPinyin('xyz'),null);
    assert.equal(parseInput('xyz')?.fallback,true);
    for (const text of ['', '五个汉字名字', 'abc!', '123', 'li6', '李 li']) assert.equal(parseInput(text),null);
});
test('English rules and meaningful sound scores', () => {
    assert.equal(englishSyllables('Philip')[0].onset,'f');
    assert.equal(englishSyllables('Knight')[0].onset,'n');
    assert.equal(englishSyllables('Wright')[0].onset,'r');
    assert.equal(englishSyllables('Liam').length,2);
    const target=parseInput('浩然')!.syllables;
    assert.ok(score(target,englishSyllables('Howard')).score > score(target,englishSyllables('Bob')).score);
});
test('real SSA recommendations favor matching initials', () => {
    for (const [input, gender, pattern] of [['浩然','male',/^H/],['思雨','female',/^[SCZ]/],['嘉豪','male',/^[JG]/],['ming','male',/^M/]] as const) {
        const rows=JSON.parse(readFileSync(`public/data/1994-${gender}.json`,'utf8'));
        const top=recommend(parseInput(input)!,rows).slice(0,10);
        assert.ok(top.filter(x=>pattern.test(x.person.name)).length >= 7, `${input}: ${top.map(x=>x.person.name)}`);
    }
});
test('common naming characters and phoneme mappings', () => {
    const expected: Record<string,string> = {鑫:'xin',涵:'han',桐:'tong',萱:'xuan',昊:'hao',睿:'rui',妍:'yan',彤:'tong',梓:'zi',宸:'chen',沐:'mu',诺:'nuo',嘉:'jia',雨:'yu',思:'si',明:'ming'};
    for (const [char, reading] of Object.entries(expected)) assert.equal(parseInput(char)?.pinyin, reading, char);
    for (const [input, onset, vowel, coda] of [['li','l','i',''],['xin','ɕ','i','n'],['jia','tɕ','iɑ',''],['hao','x','ɑʊ',''],['yu','Y','y',''],['yan','Y','iɛ','n'],['ye','Y','iɛ',''],['ying','Y','i','ŋ'],['wei','W','ueɪ',''],['you','Y','iou','']] as const) {
        const syllable=parseInput(input)!.syllables[0]; assert.deepEqual([syllable.onset,syllable.vowel,syllable.coda],[onset,vowel,coda],input);
    }
    assert.notEqual(parseInput('si')!.syllables[0].vowel,parseInput('li')!.syllables[0].vowel);
    assert.equal(parseInput('乐嘉豪')?.pinyin,'yue jia hao');
    assert.equal(parseInput('欧阳子涵')?.syllables.map(s=>s.text).join(' '),'zi han');
    for (const s of ['HÀO RÁN','hao4 ran2','lǜ','lu:']) { if(s==='lu:') assert.equal(parseInput(s),null); else assert.ok(parseInput(s)); }
});
test('English phonemes distinguish consonants and open and closed vowels', () => {
    assert.equal(englishSyllables('Charles')[0].onset,'tʃ');
    assert.equal(englishSyllables('Charlotte')[0].onset,'ʃ');
    assert.equal(englishSyllables('Michael').length,2);
    assert.equal(englishSyllables('Michael')[0].coda,'k');
    assert.equal(englishSyllables('Levi')[0].vowel,'i');
    assert.equal(englishSyllables('Legend')[0].vowel,'ɛ');
    assert.equal(englishSyllables('Pete')[0].vowel,'i');
    assert.equal(englishSyllables('Kate')[0].vowel,'eɪ');
    assert.equal(englishSyllables('Shawn')[0].onset,'ʃ');
    assert.equal(englishSyllables('Thomas')[0].onset,'θ');
});
test('representative rankings use sounds across syllables', () => {
    const top=(input:string,gender:string)=>recommend(parseInput(input)!,JSON.parse(readFileSync(`public/data/1994-${gender}.json`,'utf8'))).slice(0,10).map(x=>x.person.name);
    const hao=top('浩然','male'); assert.ok(hao.slice(0,5).every(n=>/^H/.test(n)),hao.join(',')); assert.ok(hao.slice(0,5).filter(n=>/^H[aeo]/i.test(n)).length>=3,hao.join(','));
    const si=top('思雨','female'); assert.ok(si.filter(n=>n.startsWith('S')).length>=6,si.join(',')); assert.ok(!si.includes('Zoe'));
    const jia=top('嘉豪','male'); assert.ok(jia.filter(n=>/^J/.test(n)).length>=6,jia.join(','));
    const ming=top('ming','male'); assert.ok(ming.filter(n=>/^M/.test(n)).length>=8,ming.join(','));
    const yu=top('雨桐','female'); assert.ok(!yu.slice(0,3).includes('Autumn')); assert.ok(!yu.slice(0,3).includes('Eloise'));
});
