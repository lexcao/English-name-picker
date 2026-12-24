import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { setDictionary } from '../src/phonetic.ts';
import { parseSurname, evaluatePairing, AVOID_INITIALS, englishInitials } from '../src/surname.ts';
setDictionary(readFileSync(new URL('../src/pinyin-dict.txt', import.meta.url), 'utf8'));
function parsed(s: string) { const r = parseSurname(s); assert.ok(r.ok, r.ok ? '' : r.error); return r.value; }
test('常见单姓', () => {
 for (const [han, py] of Object.entries({赵:'Zhao',钱:'Qian',孙:'Sun',李:'Li',周:'Zhou',吴:'Wu',郑:'Zheng',王:'Wang',冯:'Feng',陈:'Chen',蒋:'Jiang',沈:'Shen',韩:'Han',杨:'Yang',朱:'Zhu',秦:'Qin',许:'Xu',何:'He',吕:'Lü',张:'Zhang',孔:'Kong',曹:'Cao',刘:'Liu'})) assert.equal(parsed(han).pinyin,py);
});
test('复姓和特殊姓氏读音', () => {
 assert.equal(parsed('欧阳').pinyin,'Ou Yang'); assert.equal(parsed('尉迟').pinyin,'Yu Chi'); assert.match(parsed('万俟').note,/mo qi/);
 for (const [han, py] of Object.entries({单:'Shan',曾:'Zeng',乐:'Yue',仇:'Qiu',区:'Ou',解:'Xie',查:'Zha',朴:'Piao',翟:'Zhai',覃:'Qin',华:'Hua',任:'Ren',缪:'Miao',繁:'Po',盖:'Ge',秘:'Bi',折:'She',种:'Chong',员:'Yun',句:'Gou',纪:'Ji'})) { assert.equal(parsed(han).pinyin,py); assert.ok(parsed(han).note); }
});
test('字典回退与拼音输入', () => {
 assert.equal(parsed('刘').pinyin,'Liu'); assert.equal(parsed('CHÉN').pinyin,'Chen'); assert.equal(parsed('zha1ng').pinyin,'Zhang'); assert.equal(parsed('ouyang').pinyin,'Ou Yang'); assert.equal(parsed('OU YANG').pinyin,'Ou Yang'); assert.equal(parsed('lv').pinyin,'Lü');
});
test('错误原因', () => {
 for (const [s, reason] of [['','请输入'],['陈1','数字或符号'],['陈wang','混用'],['欧阳王','超过'],['龘','查不到'],['xyz','无法拆'],['chen!','数字或符号']] ) { const r = parseSurname(s); assert.ok(!r.ok); assert.match(r.error,new RegExp(reason)); }
});
test('四类评测和缩写', () => {
 const hints = evaluatePairing('Howard',parsed('陈')); assert.equal(hints.length,4); assert.ok(hints.every(h=>h.category && h.level && h.detail)); assert.match(hints[2].detail,/未命中/);
 for (const x of ['ASS','SB','WTF']) assert.ok(AVOID_INITIALS.includes(x));
 assert.match(evaluatePairing('Sam',parsed('白'))[2].detail,/命中 SB/);
 assert.match(evaluatePairing('Walter',parsed('冯'))[2].detail,/WTF/);
 assert.match(evaluatePairing('Lee',parsed('李'))[3].detail,/押韵/);
});

test('拼写音节首字母、静音字母和缩写组合', () => {
 assert.equal(englishInitials('Howard', 2), 'HA');
 assert.equal(englishInitials('Knight', 1), 'N');
 assert.equal(englishInitials('Wright', 1), 'R');
 for (const [name, surname, hit] of [['Asher','孙','ASS'], ['Sam','白','SB'], ['Walter','冯','WTF']]) {
  const detail = evaluatePairing(name, parsed(surname))[2].detail;
  assert.match(detail, new RegExp(`命中 ${hit}`));
  assert.match(detail, new RegExp(`= ${hit}`));
 }
});
test('展示文案使用可读音值，拼音多音姓提示', () => {
 for (const py of ['shan','zeng','yue','ou','xie','zha','qin']) assert.ok(parsed(py).note, py);
 for (const locale of ['zh','en'] as const) for (const name of ['Howard','Charlotte','Cynthia','Lee']) {
  const hints = evaluatePairing(name, parsed('陈'), locale);
  for (const hint of hints) assert.doesNotMatch(hint.detail, /[ʈʂʰɕŋəæɪʊɑɔɛʌɚɹʒθðɤɿʅɝɒʃʐ]/u);
  assert.doesNotMatch(hints[3].detail, /未发现尾音冲突/);
 }
});

test('静音 h、h 声母重复与提示文案不含音标', () => {
  const huang = parsed('黄');
  const noah = evaluatePairing('Noah', huang);
  assert.match(noah[0].detail, /结尾元音/);
  assert.match(noah[0].detail, /结尾元音 o 接声母 h/);
  const leo = evaluatePairing('Leo', parsed('欧'));
  assert.match(leo[0].detail, /元音相接/);
  const sarah = evaluatePairing('Sarah', parsed('胡'));
  assert.match(sarah[0].detail, /结尾元音/);
  // 拼音 h 的声母按相近音处理：以清擦音结尾的英文名接 h 声母姓氏
  const ruth = evaluatePairing('Ruth', parsed('胡'));
  assert.ok(ruth[0].detail.length > 0);
  const ipa = /[\u0250-\u02af\u0300-\u036f\u1d00-\u1d7f]/u;
  for (const n of ['Howard', 'Charlotte', 'George', 'Chloe', 'Michael', 'Asa', 'Walter', 'Leo', 'Noah', 'Ruth', 'Jack']) {
    for (const s of ['陈', '欧阳', '黄', '吕', '张']) for (const loc of ['zh', 'en'] as const) {
      for (const h of evaluatePairing(n, parsed(s), loc)) assert.ok(!ipa.test(h.detail), `${n} ${s} ${loc}: ${h.detail}`);
    }
  }
  assert.doesNotMatch(evaluatePairing('Howard', parsed('陈'))[2].detail, /kn、wr/);
});

test('ASS、SB、WTF 缩写避雷均可触发', () => {
  assert.match(evaluatePairing('Asa', parsed('石'))[2].detail, /命中 ASS.*ASS/);
  assert.match(evaluatePairing('Sam', parsed('白'))[2].detail, /命中 SB/);
  assert.match(evaluatePairing('Walter', parsed('冯'))[2].detail, /命中 WTF.*姓氏首字母 = WTF/);
});

test('拼音输入的多音姓提示', () => {
  assert.match(parsed('shan').note, /单/);
  assert.match(parsed('zeng').note, /曾/);
});
