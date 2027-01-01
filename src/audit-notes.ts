import { extractTrendPoints, type TrendDataset } from './compare.ts';
export const SPELLING_GROUPS = [
['Caitlin','Caitlyn','Kaitlyn','Katelyn','Katelynn','Caitlynn'], ['Catherine','Katherine','Kathryn','Katharine','Cathryn'], ['Shawn','Sean','Shaun'], ['Stephen','Steven'], ['Bryan','Brian'], ['Eric','Erik'], ['Jeffrey','Geoffrey'], ['Sara','Sarah'], ['Sofia','Sophia'], ['Haley','Hailey','Hayley'], ['Zachary','Zackary','Zachery'], ['Aiden','Aidan','Ayden'], ['Megan','Meghan'], ['Jon','John'], ['Marc','Mark'], ['Ann','Anne'], ['Claire','Clare'], ['Chloe','Khloe'], ['Lucas','Lukas'], ['Nicolas','Nicholas'], ['Philip','Phillip'], ['Crystal','Krystal'], ['Tiffany','Tiffani'], ['Alan','Allan','Allen'], ['Carl','Karl'], ['Neil','Neal'], ['Jesse','Jessie'], ['Leslie','Lesley'], ['Lindsay','Lindsey'], ['Michele','Michelle'], ['Teresa','Theresa'], ['Frances','Francis']
];
export function lookupSpellingVariants(name: string, dataset: TrendDataset) {
 const key = name.trim().toLowerCase(); const group = SPELLING_GROUPS.find(g => g.some(n => n.toLowerCase() === key)); if (!group) return null;
 const scores = group.map(n => ({ name: n, score: (['male','female'] as const).flatMap(g => extractTrendPoints(n,g,dataset).points).reduce((s,p) => s + 1001 - p.rank, 0) }));
 const best = scores.reduce((a,b) => b.score > a.score ? b : a);
 return { variants: group.filter(n => n.toLowerCase() !== key), mostCommon: best.score ? best.name : null };
}
type Category = 'slang'|'sweet'|'pet'|'meme'|'word';
export const PITFALLS: {name:string; category:Category; zh:string; en:string}[] = [];
function add(category: Category, names: string[], zh: string, en: string) { for (const name of names) PITFALLS.push({name,category,zh,en}); }
add('slang',['Dick'],'Richard 的昵称，也有粗俗俚语含义。','A nickname for Richard that is also a vulgar slang term.');
add('slang',['Fanny'],'英式俚语指女性私处，美式口语指臀部。','In British slang it refers to female genitalia; in American English, buttocks.');
add('slang',['Randy'],'英式口语中也有“好色的”意思。','In British informal speech it can also mean sexually aroused.');
add('slang',['Gay'],'曾用作人名，如今也常指性取向。','Historically used as a name; now also commonly refers to sexual orientation.');
add('slang',['Wang'],'英文俚语中可指男性生殖器。','In English slang it can refer to male genitalia.');
add('sweet',['Candy','Cherry','Kitty','Bunny','Sugar','Honey','Princess','Lollipop','Doll','Cookie','Baby'],'也有甜食、爱称或昵称化的联想。','It can also evoke a sweet, term of endearment, or nickname.');
add('pet',['Lucky','Bella','Max','Charlie','Milo','Buddy','Rocky','Luna','Coco','Bailey','Daisy','Lucy'],'也常用于宠物；其中不少同时也是常见人名，只是宠物重名较多。','Also used for pets; many are common human names too, but may be shared with pets.');
add('meme',['Karen'],'网络上有时用于形容爱抱怨的中年女性，是一种刻板印象。','Sometimes used online as a stereotype of a complaining middle-aged woman.');
add('meme',['Chad'],'网络俚语中有时指自信外向的男性形象。','Online slang sometimes uses it for a confident, outgoing male persona.');
add('meme',['Kevin'],'在德国曾带有与社会阶层相关的名字刻板印象，在北美仍是常见名字。','In Germany it has been subject to a class-related name stereotype; it remains common in North America.');
add('word',['Apple','Sunny','Happy','Winner','Money','Dragon','King','Queen','Star','Sky'],'同时也是常见英文单词，可能让人先联想到字面含义。','It is also an English word, which may evoke its literal meaning.');
export function lookupPitfalls(name: string) { const key = name.trim().toLowerCase(); return PITFALLS.filter(p => p.name.toLowerCase() === key); }
