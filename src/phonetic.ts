export type Syllable = { onset: string; vowel: string; coda: string; text: string };
export type Parsed = { syllables: Syllable[]; full: Syllable[]; pinyin: string; given: boolean; fallback: boolean; unknown: string };
const initials = ['zh','ch','sh','b','p','m','f','d','t','n','l','g','k','h','j','q','x','r','z','c','s','y','w'];
const finals = 'a o e ai ei ao ou an en ang eng ong er i ia ie iao iu ian in iang ing iong u ua uo uai ui uan un uang ueng v ve van vn'.split(' ');
const legal = new Set<string>();
// The dictionary supplies the actual inventory of syllables, including uncommon ones.
let dictionary = new Map<string,string[]>();
export function setDictionary(raw: string) {
    dictionary = new Map(); legal.clear();
    for (const line of raw.split(/\r?\n/)) {
        const [reading, chars] = line.split(':'); if (!chars) continue;
        const variants = reading.split(' '); variants.forEach(v => legal.add(v));
        for (const char of chars) dictionary.set(char, variants);
    }
}
export function lookupChar(c: string): string[] | undefined { return dictionary.get(c)?.slice(); }
export const pinyinSyllable = (text: string): Syllable => pySyllable(text);
const surnames: Record<string,string> = {单:'shan',曾:'zeng',乐:'yue',仇:'qiu',区:'ou',解:'xie',查:'zha',朴:'piao',重:'chong'};
const givenDefaults: Record<string,string> = {行:'xing',乐:'le',长:'chang',重:'zhong',朝:'chao',柏:'bai',茜:'qian',茹:'ru'};
export function normalizePinyin(s: string) { return s.toLowerCase().replace(/u\u0308/g, 'v').replace(/ü/g, 'v').normalize('NFD').replace(/u\u0308/g, 'v').replace(/[\u0300-\u036f]/g, '').replace(/[1-5]/g, ''); }
export function splitPinyin(s: string): string[] | null {
    const value = normalizePinyin(s).replace(/\s+/g, '');
    const memo = new Map<number,string[] | null>();
    function split(i: number): string[] | null {
        if (i === value.length) return [];
        if (memo.has(i)) return memo.get(i)!;
        for (let end = Math.min(i + 6, value.length); end > i; end--) {
            const part = value.slice(i,end);
            if (legal.has(part)) { const rest = split(end); if (rest) { const result = [part,...rest]; memo.set(i,result); return result; } }
        }
        memo.set(i,null); return null;
    }
    return split(0);
}
function pySyllable(text: string): Syllable {
    let initial = initials.find(x => text.startsWith(x)) ?? '';
    let final = text.slice(initial.length);
    if (initial === 'y') { final = final.startsWith('u') ? 'v' + final.slice(1) : final.startsWith('i') ? final : 'i' + final; initial = 'Y'; }
    if (initial === 'w') { final = final.startsWith('u') ? final : 'u' + final; initial = 'W'; }
    const onsetMap: Record<string,string> = {j:'tɕ',q:'tɕʰ',x:'ɕ',zh:'ʈʂ',ch:'ʈʂʰ',sh:'ʂ',r:'ʐ',z:'ts',c:'tsʰ',h:'x'};
    const special: Record<string,string> = {i:'i',ia:'iɑ',ie:'iɛ',iao:'iɑʊ',iu:'iou',ian:'iɛ',iang:'iɑ',iong:'iʊ',u:'u',uo:'uɔ',ui:'ueɪ',uei:'ueɪ',un:'uə',v:'y',ve:'yɛ',van:'yɛ',vn:'y',a:'ɑ',o:'ɔ',e:'ɤ',ai:'aɪ',ei:'eɪ',ao:'ɑʊ',ou:'ou',an:'ɑ',en:'ə',ang:'ɑ',eng:'ə',ong:'ʊ',er:'ɚ',ing:'i',in:'i'};
    const coda = final.endsWith('ng') ? 'ŋ' : final.endsWith('n') ? 'n' : '';
    let vowel = special[final] ?? special[coda ? final.slice(0,-(coda === 'ŋ' ? 2 : 1)) : final] ?? final;
    if (final === 'i' && ['z','c','s'].includes(initial)) vowel = 'ɿ';
    if (final === 'i' && ['zh','ch','sh','r'].includes(initial)) vowel = 'ʅ';
    return {onset:onsetMap[initial] ?? initial, vowel, coda, text};
}
export function parseInput(input: string): Parsed | null {
    const value = input.trim(); if (!value) return null;
    if (/^[\u3400-\u9fff]+$/u.test(value)) {
        const chars = Array.from(value); if (chars.length > 4) return null;
        let unknown = '';
        const parts = chars.map((c,i) => { const p = (i === 0 && chars.length >= 3 ? surnames[c] : undefined) ?? givenDefaults[c] ?? dictionary.get(c)?.[0]; if (!p) unknown += c; return p ?? ''; });
        if (parts.every(p => !p)) return null;
        const full = parts.filter(Boolean).map(pySyllable), given = chars.length >= 3;
        const chosen = given ? parts.slice(-2).filter(Boolean).map(pySyllable) : full;
        return { syllables: chosen.length ? chosen : full, full, pinyin: parts.map(p => p || '?').join(' '), given, fallback:false, unknown };
    }
    // Tone digits are allowed only as pinyin tone marks, not arbitrary numbers.
    if (!/^[a-zA-ZüÜ\u00c0-\u024f\u0300-\u036f\s1-5]+$/u.test(value) || /[1-5]{2}|^[1-5]|[1-5](?=[1-5])/u.test(value)) return null;
    const normalized = normalizePinyin(value).replace(/\s+/g,'');
    if (!normalized || normalized.length > 24) return null;
    const parts = splitPinyin(value); const fallback = !parts;
    const syllables = (parts ?? [normalized]).map(pySyllable);
    return { syllables, full:syllables, pinyin: (parts ?? [normalized]).join(' '), given:false, fallback, unknown:'' };
}
// Pronunciations that are especially hard to infer from spelling. The general parser
// below handles the rest of the SSA inventory.
const exceptions: Record<string,string> = {
 michael:'m aɪ k|k ə l', charlotte:'ʃ ɑ r|l ə t', chloe:'k l oʊ| i', christina:'k r ɪ s|t i|n ə', christopher:'k r ɪ s|t ə|f ɚ',
 liam:'l i| ə m', leo:'l i| oʊ', leon:'l i| ɑ n', levi:'l i|v aɪ', peter:'p i|t ɚ',
 legend:'l ɛ|dʒ ə n d', leslie:'l ɛ z|l i', lester:'l ɛ s|t ɚ',
 sierra:'s i|ɛ r|ə', selena:'s ə|l i|n ə', sylvia:'s ɪ l|v i|ə', cynthia:'s ɪ n|θ i|ə',
 jason:'dʒ eɪ|s ə n', jonah:'dʒ oʊ|n ə', john:'dʒ ɑ n', joel:'dʒ oʊ l', joshua:'dʒ ɑ|ʃ u|ə',
 susie:'s u|z i', sue:'s u', jay:'dʒ eɪ', skylar:'s k aɪ|l ɚ', skyla:'s k aɪ|l ə',
 zoe:'z oʊ| i', gerald:'dʒ ɛ r|ə l d', gerard:'dʒ ə|r ɑ r d', autumn:' ɔ|t ə m', eloise:' ɛ|l oʊ|i z'
};
function consonants(s:string): string {
    s = s.replace(/j/g, 'dʒ').replace(/^y(?=[aeiou])/, 'Y');
    return s.replace(/^kn/,'n').replace(/^wr/,'r').replace(/tch/g,'tʃ').replace(/ch/g,'tʃ').replace(/sh/g,'ʃ').replace(/th/g,'θ').replace(/wh/g,'w').replace(/ph/g,'f').replace(/gh/g,'').replace(/ng/g,'ŋ').replace(/ck/g,'k').replace(/qu/g,'kw').replace(/dg(?=[eiy])/g,'dʒ').replace(/c(?=[eiy])/g,'s').replace(/c/g,'k').replace(/g(?=[eiy])/g,'dʒ').replace(/x/g,'ks');
}
export function englishSyllables(name: string): Syllable[] {
    const word = name.toLowerCase().replace(/[^a-z]/g,'');
    if (exceptions[word]) return exceptions[word].split('|').map(part => {
        const bits=part.trim().split(/\s+/); const vowelIndex=bits.findIndex(x=>/^[aeiouɑɒɔɛæəɪʊɝɚ]/.test(x));
        const i=vowelIndex < 0 ? 0 : vowelIndex;
        return {onset:bits.slice(0,i).join(''),vowel:bits[i],coda:bits.slice(i+1).join(''),text:part.trim().replace(/ /g,'')};
    });
    let s=word.replace(/^y(?=[aeiou])/, 'Y'); const magic=/[aeiou][^aeiouy]e$/.test(s);
    if (magic) s=s.slice(0,-1);
    const matches=[...s.matchAll(/eigh|igh|ee|ea|ie|ai|ay|oa|oo|ou|ow|oi|oy|au|aw|[aeiouy]/g)];
    if (!matches.length) return [{onset:consonants(s),vowel:'',coda:'',text:consonants(s)}];
    const boundaries:number[]=[];
    for(let i=0;i<matches.length-1;i++) {
        const end=matches[i].index!+matches[i][0].length, next=matches[i+1].index!;
        const cluster=s.slice(end,next);
        const last=/((?:tch|ch|sh|th|wh|ph|qu)|[^aeiouy])$/.exec(cluster)?.[0] ?? '';
        boundaries.push(next-last.length);
    }
    return matches.map((m,i)=>{
        const start=i ? boundaries[i-1] : 0, end=i<boundaries.length ? boundaries[i] : s.length;
        const before=s.slice(start,m.index), after=s.slice(m.index!+m[0].length,end);
        const closed=!!after; const long=(!closed && i<matches.length-1) || (magic && i===matches.length-1);
        const values:Record<string,string>={ee:'i',ea:'i',ie:'i',eigh:'eɪ',igh:'aɪ',ai:'eɪ',ay:'eɪ',oa:'oʊ',oo:'u',ou:'aʊ',ow:'oʊ',oi:'ɔɪ',oy:'ɔɪ',au:'ɔ',aw:'ɔ',a:long?'eɪ':'æ',e:long?'i':'ɛ',i:long?'aɪ':'ɪ',o:long?'oʊ':'ɑ',u:long?'u':'ʌ',y:i===matches.length-1&&i>0?'i':long?'aɪ':'ɪ'};
        const onset=consonants(before), vowel=values[m[0]] ?? m[0], coda=consonants(after);
        return {onset,vowel,coda,text:onset+vowel+coda};
    });
}
function onsetScore(a:string,b:string) {
    if(a===b) return 1;
    if(!a || !b) return 0;
    const groups=[['tɕ','dʒ','ʈʂ'],['tɕʰ','tʃ','ʈʂʰ'],['ɕ','ʃ','ʂ'],['ts','tsʰ','s','z'],['ʐ','r'],['b','p'],['d','t'],['k','g'],['f','v'],['x','h']];
    if(groups.some(g=>g.includes(a)&&g.includes(b))) return .8;
    if ((a === 'Y' && !b) || (b === 'Y' && !a)) return .6;
    // Affricate vs its stop component (ts/t, dʒ/d) is only loosely similar; plain stops must not match.
    if ((a.length > 1 && b.length === 1 && a.startsWith(b) && !/[ɕʂʃʒ]/.test(a)) || (b.length > 1 && a.length === 1 && b.startsWith(a) && !/[ɕʂʃʒ]/.test(b))) return .35;
    return 0;
}
function vowelScore(a:string,b:string) {
    if(a===b) return 1;
    const groups=[['i','ɪ','ɿ','ʅ'],['ɑ','ɑʊ','aʊ','æ','ɔ','ɒ'],['eɪ','ɛ','e','ɤ','ə','ʌ','ɚ','ɝ'],['u','ʊ','ou','oʊ','ɔ'],['y','u','ʊ'],['iɑ','iɛ','iɛn','ɛ'],['ueɪ','eɪ'],['iou','oʊ','u']];
    if(groups.some(g=>g.includes(a)&&g.includes(b))) return .7;
    if ((a === 'iɑ' && ['æ','eɪ'].includes(b)) || (b === 'iɑ' && ['æ','eɪ'].includes(a))) return .8;
    if ((a === 'iɑ' && b === 'ɑ') || (b === 'iɑ' && a === 'ɑ')) return .45;
    if(a.startsWith(b) || b.startsWith(a)) return .55;
    return .1;
}
function codaScore(a:string,b:string) {
    if(a===b) return 1;
    if(['n','ŋ','m'].includes(a) && ['n','ŋ','m'].includes(b)) return .8;
    if(!a || !b) return .2;
    return 0;
}
export function score(input:Syllable[], english:Syllable[]) {
    if (!input.length || !english.length) return {score:0,onset:0,vowel:0,rhythm:false};
    const vowel=vowelScore(input[0].vowel,english[0].vowel);
    const onset=(!input[0].onset && !english[0].onset && vowel < .5) ? .25 : onsetScore(input[0].onset,english[0].onset);
    const pair=(a:Syllable,b:Syllable)=>.35*onsetScore(a.onset,b.onset)+.45*vowelScore(a.vowel,b.vowel)+.2*codaScore(a.coda,b.coda);
    const dp=Array.from({length:input.length+1},()=>Array(english.length+1).fill(-Infinity)); dp[0][0]=0;
    for(let i=0;i<=input.length;i++) for(let j=0;j<=english.length;j++) {
        if(i<input.length && j<english.length) dp[i+1][j+1]=Math.max(dp[i+1][j+1],dp[i][j]+pair(input[i],english[j]));
        if(i<input.length) dp[i+1][j]=Math.max(dp[i+1][j],dp[i][j]-.35);
        if(j<english.length) dp[i][j+1]=Math.max(dp[i][j+1],dp[i][j]-.35);
    }
    const nasal=(c:string)=>['n','ŋ','m'].includes(c);
    const lastIn=input[input.length-1], lastEn=english[english.length-1];
    const nasalBonus=nasal(lastIn.coda) ? (nasal(lastEn.coda) ? .06 : -.06) : 0;
    const rhythm=input.length===english.length;
    const aligned=Math.max(0,dp[input.length][english.length]/Math.max(input.length,english.length));
    const value=100*(.40*onset+.33*vowel+.19*aligned+.08*(rhythm?1:Math.max(0,1-.45*Math.abs(input.length-english.length)))+nasalBonus-(onset < .5 ? .15 : 0));
    return {score:Math.round(value),onset,vowel,rhythm};
}
export function recommend<T extends {name:string; rank:number; occurrences:number}>(parsed:Parsed, rows:T[]) {
    return rows.map(person => {
        const sounds=englishSyllables(person.name); let match=score(parsed.syllables,sounds);
        if(parsed.given) { const whole=score(parsed.full,sounds); if(whole.score*.88>match.score) match={...whole,score:Math.round(whole.score*.88)}; }
        return {person,sounds,...match};
    }).sort((a,b)=>(b.score+2/(1+b.person.rank/50))-(a.score+2/(1+a.person.rank/50)) || a.person.rank-b.person.rank || b.person.occurrences-a.person.occurrences || a.person.name.localeCompare(b.person.name));
}

/** Human-readable Latin spelling of a phoneme sequence, for display only. */
const readableMap: [string, string][] = [['tɕʰ','q'],['tɕ','j'],['ʈʂʰ','ch'],['ʈʂ','zh'],['dʒ','j'],['tʃ','ch'],['tsʰ','c'],['ts','z'],['ɕ','x'],['ʂ','sh'],['ʃ','sh'],['ʐ','r'],['θ','th'],['ð','th'],['ʒ','zh'],['ɹ','r'],['ŋ','ng'],['Y','y'],['W','w'],['iɑ','ia'],['iɛ','ie'],['iou','iu'],['ueɪ','uei'],['ɑʊ','ao'],['aʊ','ao'],['aɪ','ai'],['eɪ','ei'],['oʊ','o'],['ɔɪ','oi'],['ɑ','a'],['ɒ','o'],['ɔ','o'],['ɛ','e'],['æ','a'],['ə','e'],['ʌ','a'],['ɪ','i'],['ʊ','u'],['ɚ','er'],['ɝ','er'],['ɿ','i'],['ʅ','i'],['ɤ','e'],['y','yu']];
export function readableSound(s: string): string {
    let out = '';
    outer: for (let i = 0; i < s.length;) {
        for (const [from, to] of readableMap) if (s.startsWith(from, i)) { out += to; i += from.length; continue outer; }
        out += s[i]; i++;
    }
    return out;
}
