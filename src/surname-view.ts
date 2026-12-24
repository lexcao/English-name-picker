import { evaluatePairing, parseSurname } from './surname';
const esc = (s: string) => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
function englishError(error: string): string {
 if (error.includes('混用')) return 'Use either Chinese characters or pinyin, not both.';
 if (error.includes('超过')) return 'A Chinese surname can contain at most two characters.';
 if (error.includes('复姓')) return 'Compound surname not recognized; enter its pinyin instead.';
 if (error.includes('查不到')) return 'Pronunciation not found in the dictionary; enter pinyin instead.';
 if (error.includes('无法拆')) return 'Pinyin must contain one or two valid syllables.';
 if (error.includes('请输入')) return 'Enter a surname.';
 return 'The input contains invalid characters or numbers.';
}
export function surnameForm(input: string, ready: boolean, locale: 'zh'|'en'): string {
 const parsed = ready && input.trim() ? parseSurname(input) : null;
 return `<div class="surname-form"><label for="surname-input">${locale === 'zh' ? '中文姓氏搭配' : 'Chinese surname pairing'}</label><p>${locale === 'zh' ? '输入汉字姓氏或拼音，预览全名并查看近似读音提示。' : 'Enter a Chinese surname or pinyin to preview the full name and approximate pronunciation tips.'}</p><div class="phonetic-input-row"><input id="surname-input" value="${esc(input)}" autocomplete="off" placeholder="陈 / Chen"><button type="button" id="surname-clear">${locale === 'zh' ? '清除' : 'Clear'}</button></div><div class="phonetic-examples"><span>${locale === 'zh' ? '试试：' : 'Try:'}</span>${['陈','王','欧阳','zhang','单'].map(x => `<button type="button" data-surname-example="${x}">${x}</button>`).join('')}</div>${input.trim() && !ready ? `<p class="phonetic-note">${locale === 'zh' ? '正在加载拼音字典…' : 'Loading pinyin dictionary…'}</p>` : parsed ? parsed.ok ? `<p class="phonetic-parsed">${esc(input.trim())} → ${esc(parsed.value.pinyin)}${parsed.value.note ? ` · ${esc(locale === 'zh' ? parsed.value.note : 'This surname can have more than one reading; please use the pronunciation preferred by the person.')}` : ''}</p>` : `<p class="phonetic-note" role="alert">${esc(locale === 'zh' ? parsed.error : englishError(parsed.error))}</p>` : ''}</div>`;
}
export function pairingHtml(name: string, input: string, ready: boolean, locale: 'zh'|'en' = 'zh'): string {
 if (!ready || !input.trim()) return '';
 const parsed = parseSurname(input); if (!parsed.ok) return '';
 return `<div class="surname-pairing"><p class="surname-preview"><span>${locale === 'zh' ? '全名预览' : 'Full name'}</span><strong>${esc(name)} ${esc(parsed.value.pinyin)}</strong></p><ul>${evaluatePairing(name,parsed.value,locale).map(h => `<li><div><strong>${esc(h.category)}</strong><span class="surname-level ${h.level === '需注意' || h.level === 'Attention' ? 'attention' : ''}">${esc(h.level)}</span></div><span>${esc(h.detail)}</span></li>`).join('')}</ul><small>${locale === 'zh' ? '读音为近似估计，可大声试读。' : 'Pronunciations are approximate; try saying the name aloud.'}</small></div>`;
}
