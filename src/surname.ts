import { englishSyllables, lookupChar, normalizePinyin, pinyinSyllable, splitPinyin, readableSound } from './phonetic.ts';

// 百家姓常见单姓；姓氏读音优先于普通字音。
const single: Record<string, string> = Object.fromEntries(`刘:liu 赵:zhao 钱:qian 孙:sun 李:li 周:zhou 吴:wu 郑:zheng 王:wang 冯:feng 陈:chen 褚:chu 卫:wei 蒋:jiang 沈:shen 韩:han 杨:yang 朱:zhu 秦:qin 尤:you 许:xu 何:he 吕:lv 施:shi 张:zhang 孔:kong 曹:cao 严:yan 华:hua 金:jin 魏:wei 陶:tao 姜:jiang 戚:qi 谢:xie 邹:zou 喻:yu 柏:bai 水:shui 窦:dou 章:zhang 云:yun 苏:su 潘:pan 葛:ge 奚:xi 范:fan 彭:peng 郎:lang 鲁:lu 韦:wei 昌:chang 马:ma 苗:miao 凤:feng 花:hua 方:fang 俞:yu 任:ren 袁:yuan 柳:liu 酆:feng 鲍:bao 史:shi 唐:tang 费:fei 廉:lian 岑:cen 薛:xue 雷:lei 贺:he 倪:ni 汤:tang 滕:teng 殷:yin 罗:luo 毕:bi 郝:hao 邬:wu 安:an 常:chang 乐:yue 于:yu 时:shi 傅:fu 皮:pi 卞:bian 齐:qi 康:kang 伍:wu 余:yu 元:yuan 卜:bu 顾:gu 孟:meng 平:ping 黄:huang 和:he 穆:mu 萧:xiao 尹:yin 姚:yao 邵:shao 湛:zhan 汪:wang 祁:qi 毛:mao 禹:yu 狄:di 米:mi 贝:bei 明:ming 臧:zang 计:ji 伏:fu 成:cheng 戴:dai 谈:tan 宋:song 茅:mao 庞:pang 熊:xiong 纪:ji 舒:shu 屈:qu 项:xiang 祝:zhu 董:dong 梁:liang 杜:du 阮:ruan 蓝:lan 闵:min 席:xi 季:ji 麻:ma 强:qiang 贾:jia 路:lu 娄:lou 危:wei 江:jiang 童:tong 颜:yan 郭:guo 梅:mei 盛:sheng 林:lin 刁:diao 钟:zhong 徐:xu 邱:qiu 骆:luo 高:gao 夏:xia 蔡:cai 田:tian 樊:fan 胡:hu 凌:ling 霍:huo 虞:yu 万:wan 支:zhi 柯:ke 昝:zan 管:guan 卢:lu 莫:mo 房:fang 裘:qiu 缪:miao 干:gan 解:xie 应:ying 宗:zong 丁:ding 宣:xuan 贲:ben 邓:deng 郁:yu 单:shan 曾:zeng 仇:qiu 区:ou 查:zha 朴:piao 翟:zhai 覃:qin 繁:po 盖:ge 秘:bi 折:she 种:chong 员:yun 句:gou`.split(' ').map(x => x.split(':')));
const compounds: Record<string,string> = {'欧阳':'ou yang','司马':'si ma','上官':'shang guan','诸葛':'zhu ge','东方':'dong fang','夏侯':'xia hou','皇甫':'huang fu','尉迟':'yu chi','长孙':'zhang sun','慕容':'mu rong','司徒':'si tu','令狐':'ling hu','宇文':'yu wen','公孙':'gong sun','端木':'duan mu','万俟':'mo qi'};
const special = new Set('单曾乐仇区解查朴翟覃华任缪繁盖秘折种员句纪'.split(''));
export type Surname = { pinyin: string; syllables: string[]; source: 'hanzi' | 'pinyin'; note: string };
export type SurnameResult = { ok: true; value: Surname } | { ok: false; error: string };
export function parseSurname(input: string): SurnameResult {
 const s = input.trim(); if (!s) return {ok:false,error:'请输入姓氏。'};
 const han = /[\u3400-\u9fff]/u.test(s), latin = /[a-zA-ZüÜ\u00c0-\u024f]/u.test(s);
 if (han && latin) return {ok:false,error:'请勿混用汉字和拼音。'};
 let parts: string[], note = '', source: Surname['source'];
 if (han) {
  if (!/^[\u3400-\u9fff]+$/u.test(s)) return {ok:false,error:'姓氏含数字或符号。'};
  if (s.length > 2) return {ok:false,error:'汉字姓氏不能超过 2 个字。'};
  source = 'hanzi';
  if (s.length === 2) { if (!compounds[s]) return {ok:false,error:'未识别该复姓，请直接输入拼音。'}; parts = compounds[s].split(' '); if (s === '尉迟' || s === '万俟') note = `复姓 ${s} 常读 ${parts.join(' ')}，如不符请直接输入拼音。`; }
  else { const readings = lookupChar(s); const reading = single[s] ?? readings?.[0]; if (!reading) return {ok:false,error:`字典里查不到“${s}”的读音，请直接输入拼音。`}; parts = [reading]; if (special.has(s)) note = `${s} 作姓氏常读 ${reading}${s === '覃' ? '，也读 tan' : s === '华' ? '（第四声）' : ''}，如不符请直接输入拼音。`; else if ((readings?.length ?? 0) > 1) note = `该字有多个读音，按 ${reading} 处理，如不符请直接输入拼音。`; }
 } else {
  if (!/^[a-zA-ZüÜ\u00c0-\u024f\u0300-\u036f\s1-5]+$/u.test(s) || /^[1-5]/.test(s) || /[1-5]{2}/.test(s)) return {ok:false,error:'输入含无效数字或符号。'};
  source = 'pinyin'; const norm = normalizePinyin(s).replace(/\s+/g,'');
  const compound = Object.values(compounds).find(x => x.replace(/ /g,'') === norm);
  const split = compound ? compound.split(' ') : s.trim().split(/\s+/).flatMap(x => { const normalized = normalizePinyin(x); if (/^(lv|lve|nv|nve)$/.test(normalized)) return [normalized]; return splitPinyin(x) ?? ['']; });
  if (!split.length || split.some(x => !x) || split.length > 2) return {ok:false,error:'拼音无法拆成合法音节（姓氏最多两个音节）。'};
  parts = split;
  if (parts.length === 1) { const chars = [...special].filter(c => single[c] === parts[0]); if (chars.length) note = `${chars.join("、")} 作姓氏常读 ${parts[0]}，具体读音请以本人习惯为准。`; }
 }
 return {ok:true,value:{pinyin:parts.map(p => p[0].toUpperCase()+p.slice(1).replace(/v/g,'ü')).join(' '),syllables:parts,source,note}};
}
// 普通的 AS、BS 不列入，减少误报；这里只提示潜在歧义，不判断使用者意图。
export const AVOID_INITIALS = ['ASS','SB','WTF','BT','JB','WC','TMD','CNM','NMSL','FU','FUK','SEX','KKK','SM','MLGB','NMD','WSND','GD','LJ','PISS'];
export type PairingHint = { category: string; level: string; detail: string };
// Approximate spelling boundaries use vowel groups and the final consonant before the next group.
export function englishInitials(name: string, count: number): string {
 const word = name.toLowerCase().replace(/[^a-z]/g, '');
 if (!word) return '';
 const start = /^(kn|wr)/.test(word) ? 1 : 0;
 const matches = [...word.matchAll(/eigh|igh|ee|ea|ie|ai|ay|oa|oo|ou|ow|oi|oy|au|aw|[aeiouy]/g)];
 const letters = [word[start]];
 for (let i = 1; i < count; i++) {
  const prev = matches[i-1], next = matches[i];
  if (!prev || !next) break;
  const end = prev.index! + prev[0].length, cluster = word.slice(end, next.index);
  const onset = /(?:tch|ch|sh|th|wh|ph|qu|[^aeiouy])$/.exec(cluster)?.[0] ?? '';
  letters.push(word[next.index! - onset.length]);
 }
 return letters.join('').toUpperCase();
}
export function evaluatePairing(name: string, surname: Surname, locale: 'zh'|'en' = 'zh'): PairingHint[] {
 const sounds = englishSyllables(name).map(x => ({...x})); if (/[aeiouy]h$/i.test(name.trim())) { const tail = sounds[sounds.length-1]; if (tail.coda === 'h') tail.coda = ''; } const last = sounds[sounds.length-1], first = pinyinSyllable(surname.syllables[0]);
 const end = readableSound(last.coda || last.vowel) || 'unknown';
 const py = surname.syllables[0];
 const onset = /^(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])/.exec(py)?.[0] ?? '';
 const final = py.slice(onset.length) || py;
 const start = onset || final;
 const similar = (a:string,b:string) => !!a && !!b && (a === b || [['s','z','ʂ','ʃ'],['h','x'],['n','l'],['l','r','ʐ'],['p','b'],['t','d'],['k','g']].some(g => g.includes(a) && g.includes(b)));
 const repeated = similar(last.coda.slice(-1), first.onset.slice(0,1)), cluster = last.coda.length >= 2 && !!first.onset;
 const zhFlow = last.coda && !onset ? `结尾辅音 ${end} 接元音 ${start}，可自然连读。` : !last.coda && !onset ? `结尾元音 ${end} 接元音 ${start}，元音相接时需留意过渡。` : repeated ? `结尾辅音 ${end} 接声母 ${start}，相同或相近的辅音容易重复卡顿。` : cluster ? `结尾辅音 ${end} 接声母 ${start}，多个辅音连续可能较难读。` : last.coda ? `结尾辅音 ${end} 接声母 ${start}，两者不同，衔接顺畅。` : `结尾元音 ${end} 接声母 ${start}，衔接顺畅。`;
 const enFlow = last.coda && !onset ? `Final consonant ${end} leads into vowel ${start}.` : !last.coda && !onset ? `Final vowel ${end} meets vowel ${start}; take care with the transition.` : repeated ? `Final consonant ${end} and initial ${start} sound alike and may be difficult to join.` : cluster ? `Final consonants ${end} followed by initial ${start} may be difficult to join.` : `Final ${last.coda ? 'consonant' : 'vowel'} ${end} leads smoothly into initial ${start}.`;
 const initials = surname.syllables.map(x => x[0].toUpperCase()).join('');
 const firstInitial = englishInitials(name, 1);
 const short = firstInitial + initials, syllableInitials = englishInitials(name, sounds.length);
 const extended = syllableInitials + initials, hits = [...new Set([short,extended])].filter(x => AVOID_INITIALS.includes(x));
 const rhyme = last.vowel === first.vowel && last.coda === first.coda;
 const englishFinal = readableSound(last.vowel + last.coda) || 'unknown';
 const conflict = rhyme ? `英文末音节韵尾 ${englishFinal} 与姓氏韵母 ${final} 读音相同，形成押韵。` : repeated ? `英文尾音 ${end} 与姓氏声母 ${start} 相同或相近。` : `英文尾音 ${end} 与姓氏声母 ${start}、韵母 ${final} 未构成重复或押韵。`;
 const enConflict = rhyme ? `English final sound ${englishFinal} rhymes with surname final ${final}.` : repeated ? `English ending ${end} and surname initial ${start} sound alike.` : `English ending ${end} does not repeat or rhyme with surname initial ${start} or final ${final} under these checks.`;
 const n=sounds.length, m=surname.syllables.length;
 const formula = `${firstInitial} + ${initials} = ${short}; ${syllableInitials} + ${initials} = ${extended}`;
 if (locale === 'en') return [
  {category:'Flow',level:repeated || cluster ? 'Attention' : !last.coda && !onset ? 'Fair' : 'Smooth',detail:enFlow},
  {category:'Syllable rhythm',level:n+m <= 4 ? 'Balanced' : 'Long',detail:`${name}: ${n} syllable(s) + ${surname.pinyin}: ${m} syllable(s) = ${n+m} syllable(s).`},
  {category:'Initials check',level:hits.length?'Attention':'No match',detail:`${hits.length ? `Matched ${hits.join(', ')}. ` : 'No matches. '}Name initial + surname initials = ${short}${extended !== short ? `; English syllable initials + surname initials = ${extended}` : ''}.`},
  {category:'Ending sounds',level:rhyme || repeated?'Attention':'No conflict',detail:enConflict}
 ];
 return [
  {category:'连读流畅度',level:repeated || cluster ? '需注意' : !last.coda && !onset ? '一般' : '流畅',detail:zhFlow},
  {category:'音节节奏',level:n+m <= 4 ? '平衡' : '较长',detail:`${name} ${n} 音节 + ${surname.pinyin} ${m} 音节 = ${n+m} 音节，${n>m?'前长后短':n<m?'前短后长':'前后等长'}${m===2?'；复姓占两个音节':''}。`},
  {category:'首字母缩写避雷',level:hits.length?'需注意':'未命中',detail:`${hits.length ? `命中 ${hits.join('、')}：` : '未命中避雷列表：'}英文名首字母 + 姓氏首字母 = ${short}${extended !== short ? `，英文各音节首字母 + 姓氏首字母 = ${extended}` : ''}。`},
  {category:'尾音冲突',level:rhyme || repeated?'需注意':'未发现',detail:conflict}
 ];
}
