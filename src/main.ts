import { initSimilar, similarPage, bindSimilar, similarPeople } from './similar-view';
import { buildSimilarHash } from './similar-names';
import { batchPage, bindBatch } from './batch-view';
import { parseBrowserHash } from './browser-hash';
import { recommendSiblings } from './sibling';
import { effectiveSsaRank, matchesPopularityTier, type PopularityTier } from './popularity';
import { assessPronunciation } from './pronunciation';
import { buildUnisexList } from './unisex';
import { parseAuditHash, buildAuditHash } from './audit';
import { auditPage } from './audit-view';
import { surnameForm, pairingHtml } from './surname-view';
import { nicknameWorkplaceHtml, resolvedSurnamePinyin } from './extras-view';
import { accentFromLang, accentLang, isAccent, isSpeed, missingAccentMessage, pickVoice, speechErrorMessage, speechRate, spokenText, unsupportedMessage, type Accent, type Speed } from './voice';
import { buildRows, rowDuration, lerp, smoothstep, springStep, nearestCenter } from './overview';
import './styles.css';
import { parseInput, recommend, setDictionary, readableSound } from './phonetic';
import { startOverviewCanvas } from './overview-canvas';
import { MAX_COMPARE, analyzeNameTrend, buildShareUrl, normalizeCompareNames, normalizeName, parseShareParams, resolveNameGender, type CompareGender, type TrendDataset, type YearBirthInfo } from './compare';
import { compareMessages, renderComparePage } from './compare-view';
import { parseMeaningInput, recommendByMeaning, type NameMeaningDataset, type UnihanDataset } from './meaning';
import { browseModeSwitcher, meaningForm, meaningText, renderMeaningResults, type BrowseRecommendMode } from './meaning-view';
type Person = {
    name: string;
    gender: 'male' | 'female';
    occurrences: number;
    rank: number;
    malePct?: number; femalePct?: number; maleRank?: number; femaleRank?: number;
};
type Meta = {
    years: [
        number,
        number
    ];
    source: string;
    url: string;
};
const messages = {
    en: {
        brand: 'Name Vintage', home: 'Home', choose: 'Pick a name', browser: 'Browse names', compare: 'Compare', audit: 'Name check', check: 'Social handles',
        eyebrow: 'NAMES BORN THE YEAR YOU WERE.', title: 'Find a name from the year you were born.', intro: 'See the names U.S. parents chose most in your birth year (SSA data), hear them aloud, and keep the one that feels like you.',
        method: 'Your name, in three small steps', one: 'Start with your birth year', oneText: 'Explore popular names from your generation.', two: 'Find a familiar sound', twoText: 'Try the first letter or a sound close to your real name.', three: 'Say it out loud', threeText: 'Listen, introduce yourself, and save the names that feel right.',
        year: 'Birth year', gender: 'Name category', male: 'Male', female: 'Female', query: 'Explore names', initial: 'Starts with', all: 'All', unisex: 'Unisex',
        results: 'The possibilities', selected: 'Your shortlist', empty: 'Tap a name to add it to your shortlist.', none: 'No names match this letter. Try another.', more: 'Load more', reset: 'Reset',
        hearIt: 'Hear it', speech: 'Voice settings', enabled: 'Read names when selected', language: 'Speech language', voice: 'Voice', defaultVoice: 'Browser default', unsupported: 'Speech is unavailable in this browser.', noVoices: 'No installed voices yet. Your browser will try its default voice.',
        listen: 'Listen to', remove: 'Remove', rank: 'Rank', name: 'Name', count: 'Births', prev: 'Previous', next: 'Next', loading: 'Loading names…', error: 'Could not load local name data. Please try again.', retry: 'Try again',
        handleStep1: 'Type the handle you want, for example your English name + surname (alexchen).', handleStep2: 'Click “Check handle” to get profile links for each platform.', handleStep3: 'Open each link. If a profile page appears, the handle is taken. If it shows “not found”, it may be available; confirm on the platform’s sign-up page.', quickFill: 'Use a shortlisted name', handle: 'Try a social handle', handleHelp: 'Open a profile to check manually. A missing profile does not guarantee a handle is available; confirm on the platform.', handleLabel: 'Username', open: 'Open profile', invalid: 'Use 1–30 letters, numbers, underscores, or periods.', checkName: 'Check handle', saved: 'selected', data: 'Data: SSA, years', about: 'Top 1,000 names per year and category · National U.S. birth records', back: 'Back to names',
    },
    zh: {
        brand: '同年名', home: '首页', choose: '挑选名字', browser: '浏览名字', compare: '同屏对比', audit: '英文名体检', check: '社交账号',
        eyebrow: '和你同年出生的名字。', title: '从你出生那年，找一个英文名。', intro: '看看你出生那年美国父母最常取的名字（美国社保局 SSA 数据），听听发音，留下像你的那一个。',
        method: '三个小步骤，找到你的英文名', one: '从出生年份开始', oneText: '看看与你同龄的人常用哪些名字。', two: '寻找熟悉的声音', twoText: '试试与你本名相近的发音或首字母。', three: '大声说出来', threeText: '听听发音，试着介绍自己，留下感觉自然的名字。',
        year: '出生年份', gender: '名字类别', male: '男性', female: '女性', query: '探索名字', initial: '首字母', all: '全部', unisex: '中性',
        results: '名字灵感', selected: '我的候选名单', empty: '点击名字，将它加入候选名单。', none: '没有匹配的名字，请试试其他字母。', more: '加载更多', reset: '重置',
        hearIt: '听发音', speech: '发音设置', enabled: '选中名字时朗读', language: '朗读语言', voice: '朗读声音', defaultVoice: '浏览器默认', unsupported: '此浏览器不支持语音朗读。', noVoices: '暂无已安装的声音，浏览器将尝试默认声音。',
        listen: '朗读', remove: '移除', rank: '排名', name: '名字', count: '出生人数', prev: '上一页', next: '下一页', loading: '正在加载名字…', error: '无法加载本地名字数据，请重试。', retry: '重试',
        handleStep1: '输入你想要的账号名，例如英文名 + 姓氏（alexchen）。', handleStep2: '点击“查看账号名”按钮，获取各个平台的个人主页链接。', handleStep3: '逐个打开链接：如果出现个人主页，说明账号名已被占用；如果显示“未找到”，则可能可用，但仍需在该平台的注册页面确认。', quickFill: '使用候选名单中的名字', handle: '试试社交账号名', handleHelp: '打开个人主页手动查看。主页不存在并不代表账号名可用，请在对应平台确认。', handleLabel: '账号名', open: '打开主页', invalid: '请输入 1–30 个字母、数字、下划线或句点。', checkName: '查看账号名', saved: '个已选', data: 'Data: SSA, years', about: '每年每类别前 1,000 名 · 美国全国出生记录', back: '返回名字列表',
    }
};
function read(key: string) { try {
    return localStorage.getItem(key);
}
catch {
    return null;
} }
function save(key: string, value: string) { try {
    localStorage.setItem(key, value);
}
catch { /* Storage can be disabled. */ } }
let locale: 'en' | 'zh' = read('locale') === 'en' ? 'en' : read('locale') === 'zh' ? 'zh' : navigator.language.startsWith('zh') ? 'zh' : 'en';
let meta: Meta;
let year = 2025;
let gender: Person['gender'] | 'all' | 'unisex' = 'male';
let phoneticInput = '';
let surnameInput = read('surname') ?? '';
let surnameComposing = false;
let phoneticReady = false;
let phoneticLoading = false;
let composing = false;
let phoneticVisible = 12;
let browseMode: BrowseRecommendMode = 'phonetic';
let siblingInput = '';
let siblingVisible = 12;
let siblingAvoidInitial = true;
let siblingComposing = false;
let meaningInput = '';
let meaningComposing = false;
let meaningVisible = 12;
const meaningOpenDetails = new Set<string>();
let meaningData: NameMeaningDataset | null = null;
let unihanData: UnihanDataset | null = null;
let meaningLoading = false;
let meaningFailed = false;
async function ensureMeaningData() {
    if ((meaningData && unihanData) || meaningLoading) return;
    meaningLoading = true; meaningFailed = false;
    try {
        const [nmRes, uhRes] = await Promise.all([fetch('./data/name-meanings.json'), fetch('./data/unihan-meanings.json')]);
        if (!nmRes.ok || !uhRes.ok) throw new Error('meaning data failed');
        const [nm, uh] = await Promise.all([nmRes.json(), uhRes.json()]);
        meaningData = nm; unihanData = uh;
    } catch { meaningFailed = true; }
    finally { meaningLoading = false; if (route() === 'browser' && !meaningComposing && !surnameComposing) renderPreservingInput(); }
}
async function ensureDictionary() {
    if (phoneticReady || phoneticLoading) return;
    phoneticLoading = true;
    try { const dict = await import('./pinyin-dict.txt?raw'); setDictionary(dict.default); phoneticReady = true; }
    finally { phoneticLoading = false; if (['browser','compare','audit','batch'].includes(route()) && !composing && !surnameComposing) renderPreservingInput(); }
}
function renderPreservingInput() {
    const active = document.activeElement;
    const input = active instanceof HTMLInputElement && ['phonetic-input', 'meaning-input', 'sibling-input', 'surname-input'].includes(active.id) ? active : null;
    const focused = !!input;
    const start = input?.selectionStart, end = input?.selectionEnd;
    render();
    const next = input ? document.querySelector<HTMLInputElement>(`#${input.id}`) : null;
    if (focused && next) { next.focus({preventScroll:true}); if (start != null && end != null) next.setSelectionRange(start,end); }
}
let initial = '';
let visible = 100;
let page = 0;
let rows: Person[] = [];
let loading = false;
let failed = false;
let requestId = 0;
const selected = new Map<string, Person>();
try {
    const stored: unknown = JSON.parse(read('shortlist') ?? '[]');
    if (Array.isArray(stored)) {
        for (const person of stored) {
            if (person && typeof person.name === 'string' && person.name.trim() &&
                (person.gender === 'male' || person.gender === 'female') &&
                Number.isInteger(person.rank) && person.rank > 0 &&
                Number.isInteger(person.occurrences) && person.occurrences >= 0) {
                selected.set(person.name, { name: person.name, gender: person.gender, rank: person.rank, occurrences: person.occurrences });
            }
        }
    }
} catch { /* Ignore malformed saved shortlists. */ }
function saveShortlist() {
    save('shortlist', JSON.stringify([...selected.values()]));
}
let loadedKey = '';
let trendDataset: TrendDataset | null = null;
let trendLoading = false;
let trendFailed = false;
const compareYearCache = new Map<number, { male: Map<string, Person>; female: Map<string, Person> }>();
let compareYearRequestId = 0;
let compareNames: string[] = [];
let compareCustomTouched = false;
let compareGender: CompareGender = 'auto';
let compareShared: { names: string[]; year: number | null; gender: CompareGender } | null = null;
let compareSharedImported = false;
let compareShareCopied = false;
let compareShareTimer = 0;
let compareAddError = '';
let compareFocused: string | null = null;
let compareInspectYear: number | null = null;

function activeCompareNames(): string[] {
    if (compareShared) return compareShared.names;
    if (compareCustomTouched) return compareNames;
    return normalizeCompareNames([...selected.keys()], MAX_COMPARE);
}

async function ensureSiblingTrends() {
    if (trendDataset || trendLoading || trendFailed) return;
    trendLoading = true;
    try { trendDataset = await json<TrendDataset>('data/trends.json'); }
    catch { trendFailed = true; }
    finally { trendLoading = false; if (route() === 'browser' && !siblingComposing) renderPreservingInput(); }
}

async function ensureCompareData() {
    if (!meta || !['compare', 'audit'].includes(route())) return;
    let needsRender = false;
    if (!trendDataset && !trendLoading) {
        trendLoading = true;
        trendFailed = false;
        render();
        try {
            trendDataset = await json<TrendDataset>('data/trends.json');
        } catch {
            trendFailed = true;
        } finally {
            trendLoading = false;
            needsRender = true;
        }
    }
    if (route() === 'compare' && !compareYearCache.has(year)) {
        const reqId = ++compareYearRequestId;
        try {
            const [mRows, fRows] = await Promise.all([
                json<Person[]>('data/' + year + '-male.json'),
                json<Person[]>('data/' + year + '-female.json'),
            ]);
            if (reqId === compareYearRequestId) {
                compareYearCache.set(year, {
                    male: new Map(mRows.map(r => [r.name.toLowerCase(), r])),
                    female: new Map(fRows.map(r => [r.name.toLowerCase(), r])),
                });
                needsRender = true;
            }
        } catch {
            // Year detail is optional enhancement over trends.json
        }
    }
    if (needsRender) render();
}

const auditBirthCache = new Map<number, {male: Person[]; female: Person[]}>();
const auditBirthLoading = new Set<number>();
const auditBirthFailed = new Set<number>();
let auditAdded = false;
async function ensureAuditYear(y: number) {
    if (auditBirthCache.has(y) || auditBirthLoading.has(y) || auditBirthFailed.has(y)) return;
    auditBirthLoading.add(y);
    try { const [male, female] = await Promise.all([json<Person[]>(`data/${y}-male.json`), json<Person[]>(`data/${y}-female.json`)]); auditBirthCache.set(y, {male, female}); }
    catch { auditBirthFailed.add(y); }
    finally { auditBirthLoading.delete(y); if (route() === 'audit' && parseAuditHash(location.hash).year === y) render(); }
}
function renderAudit() {
    const params = parseAuditHash(location.hash, meta.years);
    return auditPage({params, surname: surnameInput, locale, dataset: trendDataset, loading: trendLoading, failed: trendFailed, birth: params.year ? auditBirthCache.get(params.year) ?? null : null, birthFailed: params.year ? auditBirthFailed.has(params.year) : false, ready: phoneticReady, voices: auditAccentModes(), added: auditAdded, compareCount: activeCompareNames().length});
}
function comparePage(): string {
    const names = activeCompareNames();
    const yearData = compareYearCache.get(year);
    const analyses = trendDataset
        ? names.map((name, idx) => {
              const savedPerson = selected.get(name);
              const resolvedGender = resolveNameGender(name, compareGender, trendDataset!, savedPerson?.gender);
              const yearRow = yearData?.[resolvedGender].get(name.toLowerCase());
              const exactBirthYear: YearBirthInfo | null = yearRow
                  ? { year, rank: yearRow.rank, occurrences: yearRow.occurrences }
                  : null;
              return analyzeNameTrend({
                  name,
                  colorIndex: idx,
                  preferredGender: compareGender,
                  dataset: trendDataset!,
                  birthYear: year,
                  shortlistGender: savedPerson?.gender,
                  exactBirthYear,
              });
          })
        : [];
    const inspectY = compareInspectYear ?? year;
    const similarLink = names.length >= 2 ? `<p><a href="${buildSimilarHash({names:names.slice(0,6),year,gender:'all',letter:'',easy:false,pop:'all'})}">${locale === 'zh' ? '发现同风格名字 →' : 'Discover similar names →'}</a></p>` : '';
    return renderComparePage({
        similarLink,
        locale,
        year,
        yearRange: meta.years,
        birth: yearData ? { male: [...yearData.male.values()], female: [...yearData.female.values()] } : null,
        compareGender,
        activeNames: names,
        analyses,
        shortlistNames: [...selected.keys()],
        savedSet: new Set(selected.keys()),
        isShared: Boolean(compareShared),
        sharedImported: compareSharedImported,
        shareCopied: compareShareCopied,
        addError: compareAddError,
        focusedName: compareFocused,
        inspectYear: inspectY,
        loading: trendLoading,
        failed: trendFailed,
        dataset: trendDataset,
        speechSupported: Boolean(synth),
        speechHtml: speechSettings(),
        surnameHtml: surnameForm(surnameInput, phoneticReady, locale),
        pairingHtml: (name: string) => pairingHtml(name, surnameInput, phoneticReady, locale),
        extrasHtml: (name: string) => nicknameWorkplaceHtml(name, surnameInput, phoneticReady, locale),
    });
}

function ensureNames() {
    if (route() === 'batch') void ensureDictionary();
    if (meta && ['choose', 'browser'].includes(route()) && loadedKey !== `${year}-${gender}`)
        void load();
    if (meta && ['compare', 'audit'].includes(route()))
        void ensureCompareData();
    if (meta && route() === 'audit') { const p = parseAuditHash(location.hash, meta.years); if (p.year) void ensureAuditYear(p.year); if (p.surname || surnameInput.trim()) void ensureDictionary(); }
    if (surnameInput.trim() && ['browser', 'compare', 'audit'].includes(route())) void ensureDictionary();
}
const synth = 'speechSynthesis' in window ? window.speechSynthesis : null;
let voices: SpeechSynthesisVoice[] = [];
let speechEnabled = false;
let speechLang = 'en-US';
let voiceURI = '';
let handle = '';
let shortlistOnly = false;
let speechOpen = false;
let voiceAccent: Accent = isAccent(read('voiceAccent')) ? read('voiceAccent') as Accent : 'en-US';
let voiceSpeed: Speed = isSpeed(read('voiceSpeed')) ? read('voiceSpeed') as Speed : 'normal';
let speechNotice = '';
if (isAccent(read('voiceAccent'))) speechLang = voiceAccent;
const app = document.querySelector<HTMLDivElement>('#app')!;
const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
function route() { if (parseAuditHash(location.hash).isAudit) return 'audit'; const value = location.hash.replace(/^#\/?/, '').split('?')[0]; if (['choose', 'browser', 'compare', 'check', 'batch', 'similar'].includes(value)) return value; if (compareShared && !value) return 'compare'; return ''; }
function applyBrowserHash() {
    const params = parseBrowserHash(location.hash);
    if (!params.isBrowser) return;
    if (params.unisex) gender = 'unisex';
    if (params.easy) browseEasy = true;
    if (params.sibling) { browseMode = 'sibling'; void ensureSiblingTrends(); }
}
function speak(name: string, options: { slow?: boolean; withSurname?: boolean } = {}) {
    const surname = options.withSurname ? resolvedSurnamePinyin(surnameInput, phoneticReady) : null;
    const text = spokenText(name, surname);
    if (!synth) {
        setSpeechNotice(unsupportedMessage(locale));
        return;
    }
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const accent = accentFromLang(speechLang);
    utterance.lang = accent ? accentLang(accent) : speechLang;
    utterance.rate = speechRate(options.slow ? 'slow' : voiceSpeed);
    utterance.voice = accent ? pickVoice(voices, accent, voiceURI) : voices.find(v => v.voiceURI === voiceURI) ?? null;
    utterance.onerror = (event) => {
        if (event.error === 'canceled' || event.error === 'interrupted')
            return;
        setSpeechNotice(speechErrorMessage(locale));
    };
    setSpeechNotice(accent ? missingAccentMessage(voices, accent, locale) : '');
    synth.speak(utterance);
}
function setSpeechNotice(message: string) {
    speechNotice = message;
    document.querySelectorAll<HTMLElement>('.speech-status').forEach(el => { el.textContent = message; el.hidden = !message; });
}
async function json<T>(path: string): Promise<T> {
    const response = await fetch(`${import.meta.env.BASE_URL}${path}`);
    if (!response.ok)
        throw new Error(`${response.status}: ${path}`);
    return response.json();
}
async function load() {
    const id = ++requestId;
    loadedKey = `${year}-${gender}`;
    loading = true;
    failed = false;
    rows = [];
    visible = 100;
    page = 0;
    phoneticVisible = 12; meaningVisible = 12;
    renderPreservingInput();
    try {
        const data = gender === 'all' || gender === 'unisex' ? await Promise.all((['male', 'female'] as const).map(g => json<Person[]>(`data/${year}-${g}.json`))).then(([male, female]) => gender === 'unisex' ? buildUnisexList(male, female) : [...male, ...female].sort((a,b) => b.occurrences - a.occurrences || a.rank - b.rank)) : await json<Person[]>(`data/${year}-${gender}.json`);
        if (id === requestId)
            rows = data;
    }
    catch {
        if (id === requestId) {
            failed = true;
            loadedKey = '';
        }
    }
    finally {
        if (id === requestId) {
            loading = false;
            renderPreservingInput();
        }
    }
}
function auditAccentModes() {
    const zh = locale === 'zh';
    const accent = accentFromLang(speechLang);
    const accents = ([['en-US', zh ? '美式' : 'American'], ['en-GB', zh ? '英式' : 'British']] as const).map(([a, l]) => '<button type="button" data-accent="' + a + '" aria-pressed="' + (accent === a) + '">' + l + '</button>').join('');
    const status = speechNotice || (synth ? missingAccentMessage(voices, accent ?? voiceAccent, locale) : '');
    return '<div class="voice-modes audit-accents"><div class="voice-mode" role="group" aria-label="' + (zh ? '口音' : 'Accent') + '"><span class="voice-mode-label">' + (zh ? '口音' : 'Accent') + '</span><div class="voice-mode-options">' + accents + '</div></div></div><p class="speech-status" role="status" aria-live="polite" ' + (status ? '' : 'hidden') + '>' + esc(status) + '</p>';
}
function voiceModes() {
    const zh = locale === 'zh';
    const accent = accentFromLang(speechLang);
    const group = (label: string, buttons: string) => '<div class="voice-mode" role="group" aria-label="' + label + '"><span class="voice-mode-label">' + label + '</span><div class="voice-mode-options">' + buttons + '</div></div>';
    const accents = ([['en-US', zh ? '美式' : 'American'], ['en-GB', zh ? '英式' : 'British']] as const).map(([a, l]) => '<button type="button" data-accent="' + a + '" aria-pressed="' + (accent === a) + '">' + l + '</button>').join('');
    const speeds = ([['normal', zh ? '正常' : 'Normal'], ['slow', zh ? '慢速跟读' : 'Slow']] as const).map(([sp, l]) => '<button type="button" data-speed="' + sp + '" aria-pressed="' + (voiceSpeed === sp) + '">' + l + '</button>').join('');
    const status = speechNotice || (synth ? missingAccentMessage(voices, accent ?? voiceAccent, locale) : '');
    return '<div class="voice-modes">' + group(zh ? '口音' : 'Accent', accents) + group(zh ? '语速' : 'Speed', speeds) + '</div><p class="speech-status" role="status" aria-live="polite" ' + (status ? '' : 'hidden') + '>' + esc(status) + '</p>';
}
function speechSettings() {
    const t = messages[locale];
    if (!synth)
        return '<div class="speech-panel">' + voiceModes() + '<details class="speech" ' + (speechOpen ? 'open' : '') + '><summary>' + t.speech + '</summary><p>' + t.unsupported + '</p></details></div>';
    const langs = [...new Set([speechLang, 'en-US', 'en-GB', ...voices.map(v => v.lang)])].sort();
    return '<div class="speech-panel">' + voiceModes() + '<details class="speech" ' + (speechOpen ? 'open' : '') + '><summary>' + t.speech + '</summary><div class="speech-fields"><label class="toggle"><input id="speech-enabled" type="checkbox" ' + (speechEnabled ? 'checked' : '') + '>' + t.enabled + '</label><label>' + t.language + '<select id="speech-lang">' + langs.map(l => '<option ' + (l === speechLang ? 'selected' : '') + '>' + esc(l) + '</option>').join('') + '</select></label><label>' + t.voice + '<select id="speech-voice"><option value="">' + t.defaultVoice + '</option>' + voices.filter(v => v.lang === speechLang).map(v => '<option value="' + esc(v.voiceURI) + '" ' + (v.voiceURI === voiceURI ? 'selected' : '') + '>' + esc(v.name) + '</option>').join('') + '</select></label></div>' + (!voices.length ? '<p>' + t.noVoices + '</p>' : '') + '</details></div>';
}
function form() {
    const t = messages[locale];
    return `<form id="query" class="query"><label>${t.year}<input name="year" type="number" required step="1" min="${meta.years[0]}" max="${meta.years[1]}" value="${year}" list="years"><datalist id="years">${Array.from({ length: meta.years[1] - meta.years[0] + 1 }, (_, i) => `<option value="${meta.years[1] - i}"></option>`).join('')}</datalist><small>${meta.years[0]}–${meta.years[1]}</small></label><fieldset><legend>${t.gender}</legend><div class="segmented">${(['male', 'female', 'all', 'unisex'] as const).map(g => `<label><input type="radio" name="gender" value="${g}" ${gender === g ? 'checked' : ''}><span>${t[g]}</span></label>`).join('')}</div></fieldset><button class="primary" type="submit">${t.query} <span aria-hidden="true">↗</span></button></form>`;
}
const phoneticText = {
    zh: { title:'按中文读音找名字', help:'输入 1–4 个汉字或拼音，结合当前年份和类别查找。', placeholder:'例如 浩然 或 hao ran', clear:'清空', examples:'试一试', sorted:'按读音相似度排序', invalid:'请输入 1–4 个汉字或拼音；请检查符号、数字和长度。', fallback:'未能完整切分拼音，已按字母近似匹配。', unknown:'未识别的汉字已忽略：', given:'按后两字的名字匹配，兼顾全名', whole:'按输入的读音匹配', high:'高', medium:'中', approximate:'近似发音', onset:'起始辅音相近', vowel:'元音接近', rhythm:'音节数相同', save:'收藏', saved:'已收藏', loading:'正在准备拼音字典…' },
    en: { title:'Find names by Chinese sound', help:'Enter 1–4 Chinese characters or pinyin to search this year and category.', placeholder:'e.g. 浩然 or hao ran', clear:'Clear', examples:'Try an example', sorted:'Sorted by sound similarity', invalid:'Enter 1–4 Chinese characters or pinyin. Check symbols, digits, and length.', fallback:'Pinyin could not be fully segmented; matching approximate letter sounds.', unknown:'Unrecognized characters omitted: ', given:'Matching the last two characters first, with the full name considered', whole:'Matching the sounds entered', high:'High', medium:'Medium', approximate:'Approximate sound', onset:'Similar initial sound', vowel:'Similar vowels', rhythm:'Same syllable count', save:'Save', saved:'Saved', loading:'Preparing pinyin dictionary…' }
};
function phoneticForm() {
    const p = phoneticText[locale];
    return `<div class="phonetic-form"><label for="phonetic-input">${p.title}</label><p>${p.help}</p><div class="phonetic-input-row"><input id="phonetic-input" value="${esc(phoneticInput)}" placeholder="${p.placeholder}" autocomplete="off"><button type="button" id="phonetic-clear">${p.clear}</button></div><div class="phonetic-examples"><span>${p.examples}</span>${['浩然','思雨','嘉豪','子涵','ming'].map(x => `<button type="button" data-example="${x}">${x}</button>`).join('')}</div></div>`;
}
const unisexEmpty = () => locale === 'zh' ? '这一年没有符合条件的中性名（男女双方都进入前 1000 名，且较少一方占比至少 15%）。试试其他年份或首字母。' : 'No unisex names meet the criteria this year (both genders in the top 1,000 and the smaller share at least 15%). Try another year or initial.';
const ratioText = (p: Person) => `${locale === 'zh' ? '男' : 'M'} ${p.malePct}% · ${locale === 'zh' ? '女' : 'F'} ${p.femalePct}%`;
function phoneticResults() {
    const p=phoneticText[locale], t=messages[locale];
    if (!phoneticReady) return `<p class="status" role="status">${p.loading}</p>`;
    const parsed=parseInput(phoneticInput);
    if (!parsed) return `<p class="status" role="alert">${p.invalid}</p>`;
    const matches=recommend(parsed,browseFiltered());
    if (!matches.length) return `<p class="status" role="status">${filterEmpty()}</p>`;
    return `<p class="phonetic-parsed">${esc(phoneticInput.trim())} → ${esc(parsed.pinyin)} · ${parsed.given ? p.given : p.whole}</p>${parsed.fallback ? `<p class="phonetic-note">${p.fallback}</p>` : ''}${parsed.unknown ? `<p class="phonetic-note">${p.unknown}${esc(parsed.unknown)}</p>` : ''}<div class="phonetic-grid">${matches.slice(0,phoneticVisible).map(({person, sounds, score, onset, vowel, rhythm}) => `<article class="phonetic-card"><div class="phonetic-card-top"><h3>${esc(person.name)}</h3><span class="phonetic-score">${score} · ${score >= 75 ? p.high : p.medium}</span></div><p class="phonetic-meta">#${person.rank} · ${gender === 'unisex' ? ratioText(person) : t[person.gender]} · ${person.occurrences.toLocaleString(locale)} ${t.count}</p><p class="phonetic-sound">${p.approximate}: ${esc(sounds.map(s => readableSound(s.onset + s.vowel + s.coda)).join(' · '))}</p><p class="phonetic-reason">${[onset >= .65 ? (locale === 'zh' ? `起始音 ${esc(readableSound(parsed.syllables[0].onset) || '元音')} ${onset === 1 ? '相同' : '相近'}` : p.onset) : '', vowel >= .6 ? (locale === 'zh' ? `元音 ${esc(readableSound(parsed.syllables[0].vowel))} 接近` : p.vowel) : '', rhythm ? (locale === 'zh' ? `同为 ${sounds.length} 音节` : p.rhythm) : ''].filter(Boolean).join(' · ') || (locale === 'zh' ? '整体读音近似' : 'Similar overall sound')}</p><div class="phonetic-actions"><button data-speak="${esc(person.name)}" data-speak-surname aria-label="${t.listen} ${esc(person.name)}">♪ ${t.hearIt}</button><button type="button" class="speak-slow" data-speak="${esc(person.name)}" data-speak-surname data-speak-slow aria-label="${locale === 'zh' ? '慢速跟读' : 'Listen slowly'} ${esc(person.name)}">${locale === 'zh' ? '慢速' : 'Slow'}</button><button data-select="${esc(person.name)}" data-gender="${person.gender}" aria-pressed="${selected.has(person.name)}">${selected.has(person.name) ? '✓ '+p.saved : '+ '+p.save}</button></div>${pairingHtml(person.name, surnameInput, phoneticReady, locale)}${nicknameWorkplaceHtml(person.name, surnameInput, phoneticReady, locale)}</article>`).join('')}</div>${phoneticVisible < matches.length ? `<button id="phonetic-more" class="load-more">${t.more}</button>` : ''}`;
}
function meaningResults() {
    const t = messages[locale];
    const parsed = unihanData ? parseMeaningInput(meaningInput, unihanData.chars) : null;
    const matches = parsed && meaningData
        ? recommendByMeaning(parsed, meaningData.entries, { gender: gender === 'unisex' ? 'all' : gender, yearRows: rows }).filter(match => {
            const candidates = rows.filter(row => row.name.toLowerCase() === match.entry.name.toLowerCase());
            if (gender === 'unisex' && !candidates.length) return false;
            if (!match.entry.name.toUpperCase().startsWith(initial) || (browseEasy && !assessPronunciation(match.entry.name).isEasy)) return false;
            return browsePopularity === 'all' || candidates.some(row => matchesPopularityTier(effectiveSsaRank(row, gender === 'unisex'), browsePopularity));
        })
        : [];
    if (parsed && meaningData && !matches.length) return `<p class="status" role="status">${filterEmpty()}</p>`;
    const compareSet = new Set(activeCompareNames().map(n => n.toLowerCase()));
    return renderMeaningResults({
        locale,
        year,
        loading: meaningLoading || (!meaningData && !meaningFailed),
        failed: meaningFailed,
        parsed,
        matches,
        visible: meaningVisible,
        selectedNames: new Set(selected.keys()),
        compareNames: compareSet,
        hearItLabel: t.hearIt,
        listenLabel: t.listen,
        pairingHtml: (name: string) => pairingHtml(name, surnameInput, phoneticReady, locale),
        extrasHtml: (name: string) => nicknameWorkplaceHtml(name, surnameInput, phoneticReady, locale),
        sources: { wiktionary: meaningData?.source, unihan: unihanData?.source },
        openDetails: meaningOpenDetails,
    });
}
function shortlist() {
    const t = messages[locale], c = compareMessages[locale];
    const compareAction = selected.size >= 2
        ? '<div class="shortlist-footer"><a class="shortlist-compare-btn" href="#/compare" data-open-compare="shortlist">' + c.shortlistCompare(Math.min(selected.size, MAX_COMPARE)) + '</a></div>'
        : selected.size === 1
            ? '<div class="shortlist-footer"><span class="muted">' + c.shortlistOneHint + '</span><a class="shortlist-compare-link" href="#/compare" data-open-compare="shortlist">' + c.shortlistTrySample + '</a></div>'
            : '<div class="shortlist-footer"><a class="shortlist-compare-link" href="#/compare" data-open-compare="shortlist">' + c.shortlistTrySample + '</a></div>';
    return `<aside class="panel shortlist"><div class="section-heading"><h2>${t.selected}</h2><span class="badge">${selected.size}</span></div>${selected.size ? `<ul>${[...selected.values()].map(p => `<li><button class="name-speak" data-speak="${esc(p.name)}" aria-label="${t.listen} ${esc(p.name)}">${esc(p.name)} <span aria-hidden="true">♪</span></button><div><button class="icon-button" data-handle="${esc(p.name)}" aria-label="${t.checkName}: ${esc(p.name)}">↗</button><button class="icon-button" data-remove="${esc(p.name)}" aria-label="${t.remove} ${esc(p.name)}">×</button></div></li>`).join('')}</ul>` : `<p class="muted">${t.empty}</p>`}${compareAction}${selected.size >= 2 ? `<div class="shortlist-footer"><a href="${buildSimilarHash({names:[...selected.keys()].slice(0,6),year,gender:'all',letter:'',easy:false,pop:'all'})}">${locale === 'zh' ? '找相似名字 →' : 'Find similar names →'}</a></div>` : ''}</aside>`;
}
function siblingForm() {
    const zh = locale === 'zh';
    return `<div class="phonetic-form meaning-form"><label for="sibling-input">${zh ? '按兄弟姐妹的英文名找搭配' : "Find names that pair with a sibling's English name"}</label><div class="phonetic-input-row"><input id="sibling-input" value="${esc(siblingInput)}" placeholder="Olivia、Aiden、Emma" autocomplete="off"><button type="button" id="sibling-clear">${zh ? '清空' : 'Clear'}</button></div>${siblingInput.trim() ? '' : `<div class="phonetic-examples"><span>${zh ? '试一试' : 'Try an example'}</span>${['Olivia','Aiden','Leo'].map(name => `<button type="button" data-sibling-example="${name}">${name}</button>`).join('')}</div>`}<label class="easy-filter sibling-option"><input id="sibling-avoid" type="checkbox" ${siblingAvoidInitial ? 'checked' : ''}> ${zh ? '错开首字母' : 'Avoid same initial'}</label></div>`;
}
function siblingResults() {
    const zh = locale === 'zh', t = messages[locale];
    const match = recommendSiblings(siblingInput, browseFiltered(), trendDataset, { avoidSameInitial: siblingAvoidInitial });
    if (!match.referenceValid) return `<p class="phonetic-note" role="status">${zh ? '请输入仅含英文字母的名字。' : 'Enter a name using English letters only.'}</p>`;
    const status = trendFailed ? `<p class="phonetic-note" role="status">${zh ? '年代数据加载失败，暂按其他条件推荐。' : 'Era data could not be loaded; matching uses the other criteria.'} <button type="button" id="sibling-retry">${t.retry}</button></p>` : match.eraStatus === 'pending' ? `<p class="phonetic-note" role="status">${zh ? '正在加载年代数据…' : 'Loading era data…'}</p>` : match.referenceInSsa === false ? `<p class="phonetic-note">${zh ? '该参照名未收录于美国 SSA 历年热门榜，本次仅按音节、首字母与尾音搭配推荐' : 'This reference name is not recorded in the SSA historical popular-name lists; recommendations use syllables, initials, and endings only.'}</p>` : '';
    const compared = new Set(activeCompareNames().map(n => n.toLowerCase()));
    return status + (match.results.length ? `<div class="phonetic-grid">${match.results.slice(0, siblingVisible).map(({entry, reasons, reasonsEn}) => `<article class="phonetic-card"><div class="phonetic-card-top"><h3>${esc(entry.name)}</h3></div><p class="phonetic-meta">#${entry.rank} · ${gender === 'unisex' ? ratioText(entry) : t[entry.gender]}</p><p class="phonetic-reason">${(zh ? reasons : reasonsEn).map(esc).join(' · ')}</p><div class="phonetic-actions"><button type="button" data-speak="${esc(entry.name)}" data-speak-surname>♪ ${t.hearIt}</button><button type="button" data-select="${esc(entry.name)}" data-gender="${entry.gender}" aria-pressed="${selected.has(entry.name)}">${selected.has(entry.name) ? '✓ ' + (zh ? '已收藏' : 'Saved') : (zh ? '收藏' : 'Save')}</button>${compared.has(entry.name.toLowerCase()) ? `<a class="meaning-compare-link" href="#/compare">${zh ? '已入对比 · 去对比 ↗' : 'In compare · View ↗'}</a>` : `<button type="button" data-add-compare="${esc(entry.name)}" data-gender="${entry.gender}">${zh ? '加入对比' : 'Add to compare'}</button>`}</div></article>`).join('')}</div>${siblingVisible < match.results.length ? `<button id="sibling-more" class="load-more">${t.more}</button>` : ''}` : `<p class="status">${filterEmpty()}</p>`);
}

function results(browse: boolean) {
    const t = messages[locale];
    if (loading)
        return `<p role="status" class="status">${t.loading}</p>`;
    if (failed)
        return `<p role="alert">${t.error}</p><button id="retry">${t.retry}</button>`;
    if (gender === 'unisex' && !rows.length) return `<p class="status">${unisexEmpty()}</p>`;
    if (browse && browseMode === 'sibling' && siblingInput.trim()) return siblingResults();
    if (browse && browseMode === 'meaning' && meaningInput.trim()) return meaningResults();
    if (browse && browseMode === 'phonetic' && phoneticInput.trim()) return phoneticResults();
    const filtered = browseFiltered();
    if (!filtered.length)
        return `<p class="status">${filterEmpty()}</p>`;
    if (browse) {
        const pages = Math.ceil(filtered.length / 10);
        return `<div class="table-scroll"><table><thead><tr><th>${gender === 'unisex' ? (locale === 'zh' ? '序号' : 'No.') : t.rank}</th><th>${t.name}</th><th>${gender === 'unisex' ? (locale === 'zh' ? '男女比例' : 'Male · female') : t.gender}</th><th>${t.count}</th></tr></thead><tbody>${filtered.slice(page * 10, page * 10 + 10).map(p => `<tr><td>${p.rank}</td><td><button data-select="${p.name}" aria-pressed="${selected.has(p.name)}">${p.name} ${selected.has(p.name) ? '✓' : '+'}</button></td><td>${gender === 'unisex' ? `<span class="ratio-text">${ratioText(p)}</span>` : t[p.gender]}</td><td>${p.occurrences.toLocaleString(locale)}</td></tr>`).join('')}</tbody></table></div><div class="pagination"><button id="first" ${page === 0 ? 'disabled' : ''} aria-label="${t.prev} 1">«</button><button id="prev" ${page === 0 ? 'disabled' : ''}>${t.prev}</button><span>${page + 1} / ${pages}</span><button id="next" ${page + 1 >= pages ? 'disabled' : ''}>${t.next}</button><button id="last" ${page + 1 >= pages ? 'disabled' : ''} aria-label="${t.next} ${pages}">»</button></div>`;
    }
    return `<div class="name-grid">${filtered.slice(0, visible).map(p => `<button class="name-card ${selected.has(p.name) ? 'is-selected' : ''}" data-select="${p.name}" aria-pressed="${selected.has(p.name)}"><span class="name-rank">#${p.rank}</span><strong>${p.name}</strong><span class="name-mark" aria-hidden="true">${selected.has(p.name) ? '✓' : '+'}</span></button>`).join('')}</div><button class="load-more" id="more" ${visible >= filtered.length ? 'disabled' : ''}>${t.more} · ${Math.min(visible, filtered.length)} / ${filtered.length}</button>`;
}
const swipeMessages = {
    en: { hint: 'Your pinyin initial', order: 'Order', rankOrder: 'By rank', shuffle: 'Shuffle', keep: 'Keep', skip: 'Skip', undo: 'Undo', filters: 'Filters', play: 'Hear it', guide: 'Swipe left to skip, right to keep.', keys: '← Skip · → Keep · Space Listen · U Undo', end: 'A little closer to your name.', kept: 'Names kept this round', review: 'Review shortlist', restart: 'Restart', empty: 'Keep a name you love. It will be waiting here.', occurrences: 'births', remaining: 'names remaining', byRank: 'By popularity', shuffled: 'Shuffled', overview: 'Overview', overviewTitle: 'All names at a glance', overviewHint: 'Drag to explore · click a name to open it', back: 'Back to stack', ovBirths: 'births' },
    zh: { hint: '你中文名拼音的首字母', order: '排序', rankOrder: '按排名', shuffle: '随机', keep: '收藏', skip: '跳过', undo: '撤销', filters: '筛选', play: '听发音', guide: '一次认识一个名字。向左跳过，向右收藏。', keys: '← 跳过 · → 收藏 · 空格 发音 · U 撤销', end: '离你的名字，又近了一步。', kept: '本轮收藏的名字', review: '查看候选名单', restart: '重新开始', empty: '收藏一个心动的名字，让它在这里等你。', occurrences: '人使用', remaining: '个名字待探索', byRank: '按热度排列', shuffled: '随机排列', overview: '全部浏览', overviewTitle: '一眼看完所有名字', overviewHint: '拖动浏览 · 点击名字查看', back: '返回卡片', ovBirths: '人' }
};
let chooseFiltersOpen = false;
let chooseEasy = false, browseEasy = false;
const easyLabel = () => locale === 'zh' ? '中文好读' : 'Easy to say';
const tierValues: PopularityTier[] = ['all', 'top', 'common', 'rare'];
const storedTier = (key: string): PopularityTier => { const value = read(key); return tierValues.includes(value as PopularityTier) ? value as PopularityTier : 'all'; };
let choosePopularity = storedTier('choose-popularity'), browsePopularity = storedTier('browse-popularity');
const tierLabels = () => locale === 'zh' ? ['全部', '热门（#1–100）', '常见（#101–300）', '小众（#301–1000）'] : ['All', 'Popular (#1–100)', 'Common (#101–300)', 'Uncommon (#301–1000)'];
const popularityControl = (id: string, value: PopularityTier) => `<label class="popularity-control">${locale === 'zh' ? '流行度' : 'Popularity'}<select id="${id}">${tierValues.map((tier, i) => `<option value="${tier}" ${tier === value ? 'selected' : ''}>${tierLabels()[i]}</option>`).join('')}</select></label>`;
const popularityNote = () => gender === 'unisex' ? `<p class="popularity-note">${locale === 'zh' ? '中性名按当年男、女 SSA 榜中较靠前的排名划分。' : 'Unisex names use the better of their male and female SSA ranks for that year.'}</p>` : '';
const filterEmpty = () => locale === 'zh' ? '没有符合这些筛选条件的名字，请试试调整条件。' : 'No names match these filters. Try changing your selection.';
const fitsTier = (p: Person, tier: PopularityTier) => matchesPopularityTier(effectiveSsaRank(p, gender === 'unisex'), tier);
const browseFiltered = () => rows.filter(p => p.name.toUpperCase().startsWith(initial) && (!browseEasy || assessPronunciation(p.name).isEasy) && fitsTier(p, browsePopularity));
const chooseFiltered = (p: Person) => p.name.toUpperCase().startsWith(chooseInitial) && (!chooseEasy || assessPronunciation(p.name).isEasy) && fitsTier(p, choosePopularity);
const resetBrowseVisible = () => { page = 0; visible = 100; phoneticVisible = 12; meaningVisible = 12; siblingVisible = 12; };
let chooseInitial = /^[A-Z]$/.test(read('choose-initial') ?? '') ? read('choose-initial')! : '';
let chooseOrder = read('choose-order') === 'shuffle' ? 'shuffle' : 'rank';
let deckRows: Person[] = [];
let deckSource: Person[] | null = null;
let decisions: { person: Person; keep: boolean }[] = [];
let deciding = false;
let pinned: string | null = null;
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function resetDeck() {
    decisions = [];
    pinned = null;
    deckRows = [...rows].sort((a, b) => a.rank - b.rank);
    if (chooseOrder === 'shuffle') {
        for (let i = deckRows.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [deckRows[i], deckRows[j]] = [deckRows[j], deckRows[i]];
        }
    }
    deckSource = rows;
}
function availableCards() {
    if (deckSource !== rows) resetDeck();
    const done = new Set(decisions.map(d => d.person.name));
    const list = deckRows.filter(p => chooseFiltered(p) && !selected.has(p.name) && !done.has(p.name) && p.name !== pinned);
    const pin = pinned ? deckRows.find(p => p.name === pinned && chooseFiltered(p)) : undefined;
    return pin ? [pin, ...list] : list;
}
function choosePage() {
    const t = messages[locale], w = swipeMessages[locale];
    const cards = availableCards();
    return `<section class="choose-page"><div class="page-title"><div><h1>${t.choose}</h1></div></div><p class="muted guidance">${w.guide}</p>
    <div class="choose-filter-panel panel"><button type="button" id="choose-filters-toggle" aria-expanded="${chooseFiltersOpen}" aria-controls="choose-filters"><strong>${w.filters}</strong><span>${year} · ${t[gender]} · ${chooseInitial || t.all} · ${chooseOrder === 'rank' ? w.rankOrder : w.shuffle}${chooseEasy ? ' · ' + easyLabel() : ''}${choosePopularity !== 'all' ? ' · ' + tierLabels()[tierValues.indexOf(choosePopularity)] : ''}</span><span aria-hidden="true">${chooseFiltersOpen ? '−' : '+'}</span></button><div id="choose-filters" class="choose-controls ${chooseFiltersOpen ? 'is-open' : ''}"><label>${t.year}<input id="choose-year" type="number" min="${meta.years[0]}" max="${meta.years[1]}" step="1" value="${year}"></label><fieldset><legend>${t.gender}</legend><div class="segmented">${(['male', 'female', 'all', 'unisex'] as const).map(g => `<label><input type="radio" name="choose-gender" value="${g}" ${gender === g ? 'checked' : ''}><span>${t[g]}</span></label>`).join('')}</div></fieldset><label class="initial-control">${t.initial}<select id="choose-initial" title="${w.hint}">${['', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(l => `<option value="${l}" ${chooseInitial === l ? 'selected' : ''}>${l || t.all}</option>`).join('')}</select></label><label>${w.order}<select id="choose-order"><option value="rank" ${chooseOrder === 'rank' ? 'selected' : ''}>${w.rankOrder}</option><option value="shuffle" ${chooseOrder === 'shuffle' ? 'selected' : ''}>${w.shuffle}</option></select></label><div class="popularity-filters">${popularityControl('choose-popularity', choosePopularity)}<label class="easy-filter"><input id="choose-easy" type="checkbox" ${chooseEasy ? 'checked' : ''}> ${easyLabel()}</label></div>${popularityNote()}</div></div>
    <div class="workspace swipe-workspace"><section class="swipe-stage" aria-label="${t.results}">${loading ? `<p class="status" role="status">${t.loading}</p>` : failed ? `<p role="alert">${t.error}</p><button id="retry">${t.retry}</button>` : cards.length ? `<div class="deck-meta"><span>${chooseOrder === 'rank' ? w.byRank : w.shuffled}</span><span>${cards.length} ${w.remaining}</span><button type="button" id="overview-open" class="overview-open"><span aria-hidden="true">▦</span> ${w.overview}</button></div><div class="swipe-stack">${cards.slice(0, 4).map((p, i) => `<article class="swipe-card ${i === 0 ? 'is-top' : 'is-behind'}" data-name="${esc(p.name)}" style="--depth:${i};z-index:${4 - i}" ${i ? 'aria-hidden="true" inert' : ''}><div class="card-topline"><span>${gender === 'unisex' ? (locale === 'zh' ? `${year} 年中性名第 ${p.rank}` : `Unisex #${p.rank} in ${year}`) : (locale === 'zh' ? `${year} 年排名第 ${p.rank}` : `Rank #${p.rank} in ${year}`)}</span><span>${gender === 'unisex' ? ratioText(p) : t[p.gender]}</span></div><span class="stamp-keep" aria-hidden="true">${w.keep}</span><span class="stamp-skip" aria-hidden="true">${w.skip}</span><h2>${esc(p.name)}</h2><p class="card-occurrences">${p.occurrences.toLocaleString(locale)} ${w.occurrences}</p><button class="card-pronounce" data-speak="${esc(p.name)}" ${i ? 'tabindex="-1"' : ''} aria-label="${t.listen} ${esc(p.name)}">♪ <span>${t.hearIt}</span></button></article>`).join('')}</div>` : !rows.some(chooseFiltered) ? `<p class="status" role="status">${filterEmpty()}</p>` : `<div id="deck-end" class="panel" role="status"><p class="eyebrow">${t.results}</p><h2>${w.end}</h2><p>${w.kept}: <strong>${decisions.filter(d => d.keep && selected.has(d.person.name)).length}</strong></p><button id="review-shortlist">${w.review}</button><button id="restart" class="primary">${w.restart}</button></div>`}
    <div class="swipe-actions"><button id="skip" ${!cards.length || loading || failed ? 'disabled' : ''}>← ${w.skip}</button><button id="play" ${!cards.length || loading || failed || !synth ? 'disabled' : ''}>♪ ${w.play}</button><button id="keep" class="primary" ${!cards.length || loading || failed ? 'disabled' : ''}>${w.keep} ♡</button><button id="undo" class="swipe-undo" ${!decisions.length ? 'disabled' : ''}>↶ ${w.undo}</button></div><p class="swipe-keys muted">${w.keys}</p></section><div id="choose-shortlist" tabindex="-1">${shortlist().replace(t.empty, w.empty)}${speechSettings()}</div></div></section>`;
}
let overviewEl: HTMLElement | null = null;
let overviewCanvas: ReturnType<typeof startOverviewCanvas> | undefined;
let camera: { p: number; velocity: number; target: number; frame: number; last: number; focal: HTMLElement; anchor: HTMLElement; rider: HTMLElement; top: HTMLElement; dim: HTMLElement[]; S: DOMRect; cw: number; ch: number; tx: number; ty: number; s0: number } | undefined;
let hintTimer = 0, ignorePop = false, lockY = 0;
// The page under the overview must never move (the real top card flies from/to its resting rect).
window.addEventListener('scroll', () => { if (overviewEl && scrollY !== lockY) window.scrollTo({ top: lockY, behavior: 'instant' }); });
window.addEventListener('popstate', () => { if (ignorePop) { ignorePop = false; return; } if (overviewEl && !history.state?.overview) closeOverview(); });
function visibleOverviewCard(el: HTMLElement, name?: string, at?: { x: number; y: number }): HTMLElement {
    const x = at?.x ?? innerWidth / 2, y = at?.y ?? innerHeight / 2;
    if (!at) for (const hit of document.elementsFromPoint(x, y)) {
        const card = hit.closest<HTMLElement>('.overview-row .overview-card');
        if (card && el.contains(card) && !card.closest('.overview-morph') &&
            (name === undefined || card.dataset.name === name)) return card;
    }
    // Cards can have pointer-events:none during transitions. Read each eligible rect only once.
    const centers = [...el.querySelectorAll<HTMLElement>('.overview-row .overview-card')]
        .filter(card => !card.closest('.overview-morph') && (name === undefined || card.dataset.name === name))
        .map(card => {
            const r = card.getBoundingClientRect();
            return { value: card, x: r.x + r.width / 2, y: r.y + r.height / 2 };
        });
    return nearestCenter(centers, x, y)!;
}
function hideDragHint() {
    clearTimeout(hintTimer);
    overviewEl?.querySelector<HTMLElement>('.overview-drag-hint')?.classList.remove('is-visible');
}
/** Everything in <main> except the path down to the real top card (it flies itself; no clone, nothing to swap). */
function dimTargets(top: HTMLElement) {
    const out: HTMLElement[] = [];
    for (let n: HTMLElement = top; n.parentElement && n.tagName !== 'MAIN'; n = n.parentElement)
        for (const sib of n.parentElement.children) if (sib !== n) out.push(sib as HTMLElement);
    return out;
}
function resetCameraCard(c: NonNullable<typeof camera>) {
    for (const n of c.dim) n.style.opacity = '';
    Object.assign(c.top.style, { transform: '', opacity: '', transformOrigin: '', pointerEvents: '', willChange: '' });
    const stack = c.top.closest<HTMLElement>('.swipe-stack'); if (stack) stack.style.zIndex = '';
    document.body.classList.remove('overview-flying');
}
function measureCamera(focal: HTMLElement) {
    const el = overviewEl!, plane = el.querySelector<HTMLElement>('.overview-plane')!;
    const top = document.querySelector<HTMLElement>('.swipe-card.is-top')!;
    if (camera) { camera.anchor.remove(); camera.rider.remove(); camera.focal.style.position = ''; camera.focal.classList.remove('is-focal'); camera.focal.style.opacity = ''; resetCameraCard(camera); }
    const focalRow = focal.closest('.overview-row');
    el.querySelectorAll('.overview-row.is-focal-row').forEach(r => { if (r !== focalRow) r.classList.remove('is-focal-row'); });
    focalRow?.classList.add('is-focal-row');
    plane.style.transform = 'scale(1)';
    // Read the focal card where it is drawn right now (mid hover-lift included) before is-focal snaps it.
    const C = focal.getBoundingClientRect();
    focal.classList.add('is-focal');
    const S = top.getBoundingClientRect(), P = plane.getBoundingClientRect();
    const rowRects = !camera ? [...el.querySelectorAll<HTMLElement>('.overview-row')].map(row => ({ row, rect: row.getBoundingClientRect() })) : [];
    const cx = C.x + C.width / 2 - P.x - P.width / 2, cy = C.y + C.height / 2 - P.y - P.height / 2;
    const s0 = S.width / C.width;
    const FY = C.y + C.height/2;
    rowRects.forEach(({ row, rect: r }) => { row.classList.toggle('is-focal-row', row.contains(focal));
        row.style.setProperty('--d', String(Math.min(1, Math.abs(r.y + r.height/2 - FY) / (C.height * 4)))); });
    // Zero-size point fixed in the plane where the focal tile sat (rows keep drifting; the camera path must not).
    const anchor = document.createElement('i');
    Object.assign(anchor.style, { position: 'absolute', left: `${P.width / 2 + cx}px`, top: `${P.height / 2 + cy}px`, width: '0', height: '0', pointerEvents: 'none' });
    anchor.setAttribute('aria-hidden', 'true'); plane.append(anchor);
    // A second point riding on the focal tile itself: it keeps the marquee drift / inertia the fixed anchor ignores.
    const rider = document.createElement('i');
    Object.assign(rider.style, { position: 'absolute', left: '50%', top: '50%', width: '0', height: '0', pointerEvents: 'none' });
    rider.setAttribute('aria-hidden', 'true'); focal.style.position = 'relative'; focal.append(rider);
    const old = camera;
    camera = { anchor, rider, p: old?.p ?? 0, velocity: old?.velocity ?? 0, target: old?.target ?? 1, frame: old?.frame ?? 0, last: performance.now(), focal, top, dim: dimTargets(top), S,
        cw: C.width, ch: C.height, s0,
        tx: S.x + S.width / 2 - (P.x + P.width / 2) - s0 * cx,
        ty: S.y + S.height / 2 - (P.y + P.height / 2) - s0 * cy };
    if (!reducedMotion()) {
        document.body.classList.add('overview-flying');
        top.closest<HTMLElement>('.swipe-stack')!.style.zIndex = '60';
        Object.assign(top.style, { transformOrigin: '50% 50%', pointerEvents: 'none', willChange: 'auto' });
    }
}
function drawCamera() {
    if (!camera || !overviewEl) return;
    const c = camera, p = c.p, reduced = reducedMotion();
    const plane = overviewEl.querySelector<HTMLElement>('.overview-plane')!;
    const k = lerp(c.s0, innerWidth < 600 ? 1.25 : 1.45, p);
    plane.style.transform = reduced ? '' : `translate(${c.tx * (1-p)}px,${c.ty * (1-p)}px) rotateX(${18*p}deg) rotateZ(${-22*p}deg) scale(${k})`;
    overviewEl.style.opacity = reduced ? String(p) : '1';
    overviewEl.querySelector<HTMLElement>('.overview-background')!.style.opacity = String(reduced ? 1 : smoothstep(.1, .6, p));
    const bar = overviewEl.querySelector<HTMLElement>('.overview-bar')!, barO = smoothstep(.4, .9, p);
    // A transparent backdrop-filter still re-blurs the moving card underneath every frame; drop it once invisible.
    bar.style.opacity = String(barO); bar.style.visibility = barO < .005 ? 'hidden' : '';
    const dimmed = String(1-smoothstep(0, .55, p));
    for (const n of c.dim) n.style.opacity = dimmed;
    if (reduced) { c.focal.style.opacity = ''; return; }
    // The real card flies to the focal tile's projected centre; at p=0 every term is exactly identity.
    // Follow the still-moving tile while it is visible; blend to the fixed anchor as the card takes over, so p=0 is exact.
    const m = smoothstep(0, .35, p), A = c.anchor.getBoundingClientRect(), R = c.rider.getBoundingClientRect(), w = smoothstep(.15, .4, p);
    const F = { x: A.x + (R.x - A.x) * w, y: A.y + (R.y - A.y) * w, width: 0, height: 0 };
    const sx = lerp(1, k * c.cw / c.S.width, m), sy = lerp(1, k * c.ch / c.S.height, m);
    const dx = (F.x + F.width/2 - c.S.x - c.S.width/2), dy = (F.y + F.height/2 - c.S.y - c.S.height/2);
    c.top.style.transform = Math.abs(p) < 1e-5 ? '' : `translate(${dx}px,${dy}px) perspective(1400px) rotateX(${18*p}deg) rotateZ(${-22*p}deg) scale(${sx},${sy})`;
    c.top.style.opacity = String(1 - smoothstep(.15, .3, p));
    c.focal.style.opacity = p > .999 && c.target === 1 ? '' : String(smoothstep(.22, .4, p));
}
const morphLive = () => !!camera;
function clearOverviewMorph() {
    if (!camera) return;
    camera.focal.style.opacity = ''; camera.focal.classList.remove('is-focal'); camera.anchor.remove(); camera.rider.remove(); camera.focal.style.position = '';
    resetCameraCard(camera);
}
function runCamera() {
    if (!camera || camera.frame) return;
    camera.last = performance.now(); let first = true;
    const tick = (now: number) => {
        const c = camera; if (!c || !overviewEl) return;
        // First frame after open/close setup: cap dt so the motion starts from rest instead of jumping a long first step.
        const dt = Math.min(first ? 1/60 : .05, (now-c.last)/1000); c.last = now; first = false;
        if (reducedMotion()) { c.p += Math.sign(c.target-c.p)*Math.min(Math.abs(c.target-c.p),dt/.2); c.velocity=0; }
        else { const step = springStep(c.p,c.velocity,c.target,dt); c.p=step.position; c.velocity=step.velocity; }
        const settled = Math.abs(c.p-c.target)<(c.target ? .002 : .0004) && Math.abs(c.velocity)<.025;
        if (settled) { c.p=c.target; c.velocity=0; }
        drawCamera();
        overviewEl.classList.toggle('is-settled', settled && c.target === 1);
        if (!settled) { c.frame=requestAnimationFrame(tick); return; }
        c.frame=0;
        clearOverviewMorph();
        if (c.target===0) {
            overviewCanvas?.stop(); overviewCanvas=undefined; overviewEl.remove(); overviewEl=null; camera=undefined;
            document.body.classList.remove('overview-lock');
            
            idle(schedulePrebuild);
            if (pendingRender) { 'requestIdleCallback' in window ? requestIdleCallback(flushRender, { timeout: 400 }) : setTimeout(flushRender, 200); }
            document.getElementById('overview-open')?.focus({ preventScroll: true });
        } else {
            overviewCanvas?.setActive(true);
            if (read('overviewDragHint')!=='1') {
                overviewEl.querySelector<HTMLElement>('.overview-drag-hint')!.classList.add('is-visible');
                overviewCanvas?.nudge(); hintTimer=window.setTimeout(hideDragHint,3500);
            }
        }
    };
    camera.frame=requestAnimationFrame(tick);
}
function overviewNames() {
    if (deckSource !== rows) resetDeck();
    return deckRows.filter(chooseFiltered);
}
type OverviewBuild = { key: string; el: HTMLElement; rows: string[]; done: number; job: number; canvas?: ReturnType<typeof startOverviewCanvas>; focal?: HTMLElement };
let prebuilt: OverviewBuild | null = null;
/** Everything the wall's markup depends on; any change rebuilds it. */
function overviewPlan() {
    const names = overviewNames();
    if (!names.length) return null;
    const w = swipeMessages[locale], mobile = window.innerWidth < 600;
    // Only enough cards to cover the viewport's circumcircle at the wall's scale (+1 row/col of slack for wrapping).
    const span = Math.hypot(innerWidth, innerHeight) * 1.15 / (mobile ? 1.25 : 1.45);
    const perRow = Math.max(6, Math.ceil(span / (mobile ? 212 : 254)) + 2);
    const topName = availableCards()[0]?.name;
    const start = names.findIndex(p => p.name === topName);
    const ordered = start > 0 ? [...names.slice(start), ...names.slice(0,start)] : names;
    const grid = buildRows(ordered, Math.max(8, Math.ceil(span / 110) + 2), perRow);
    const card = (p: Person) => `<button type="button" class="overview-card${p.name.length > 9 ? ' is-long' : ''}" data-name="${esc(p.name)}"><strong>${esc(p.name)}${selected.has(p.name) ? '<span class="overview-star" aria-label="★">★</span>' : ''}</strong><small>${locale === 'zh' ? `${year} 年第 ${p.rank} 名 · ${p.occurrences.toLocaleString(locale)} ${w.ovBirths}` : `#${p.rank} in ${year} · ${p.occurrences.toLocaleString(locale)} ${w.ovBirths}`}</small></button>`;
    const rows = grid.map((row, r) => { const set = row.map(card).join(''); return `<div class="overview-row ${r % 2 ? 'is-alt' : ''}" style="--dur:${rowDuration(r)}s"><div class="overview-track"><div class="overview-set">${set}</div><div class="overview-set" aria-hidden="true">${set.replaceAll('<button type="button"', '<button type="button" tabindex="-1"')}</div><div class="overview-set" aria-hidden="true">${set.replaceAll('<button type="button"', '<button type="button" tabindex="-1"')}</div></div></div>`; });
    const shell = `<div class="overview-background"></div><div class="overview-drag-hint"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M8 12V5a2 2 0 0 1 4 0v6-3a2 2 0 0 1 4 0v3-1a2 2 0 0 1 4 0v6c0 4-3 6-7 6-2 0-4-1-5-3l-4-6a2 2 0 0 1 3-2l2 2"/></svg>${locale === 'zh' ? '拖动浏览' : 'Drag to explore'}</div><div class="overview-bar"><div><h2>${w.overviewTitle}</h2><p>${year} · ${messages[locale][gender]}${chooseInitial ? ` · ${chooseInitial}` : ''} · ${w.overviewHint}</p></div><button type="button" id="overview-close">← ${w.back}</button></div><div class="overview-stage"><div class="overview-plane" style="--per:${perRow}"></div></div>`;
    return { key: overviewKey(), shell, rows, title: w.overviewTitle };
}
/** Cheap identity of the wall overviewPlan() would build (no markup generated). */
function overviewKey() {
    return [locale, year, gender, chooseInitial, chooseOrder, chooseEasy, choosePopularity, innerWidth, innerHeight, availableCards()[0]?.name, overviewNames().length, [...selected.keys()].join(',')].join('|');
}
function overviewShell(plan: NonNullable<ReturnType<typeof overviewPlan>>) {
    const el = document.createElement('div');
    el.id = 'overview'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', plan.title);
    el.innerHTML = plan.shell;
    return el;
}
function dropPrebuilt() { if (prebuilt) { cancelIdle(prebuilt.job); prebuilt.canvas?.stop(); prebuilt.el.remove(); prebuilt = null; } }
const onOverviewDrag = () => { save('overviewDragHint','1'); hideDragHint(); };
const idle = (fn: (d?: IdleDeadline) => void): number => typeof requestIdleCallback === 'function' ? requestIdleCallback(fn, { timeout: 2000 }) : (setTimeout as (f: () => void, ms: number) => number)(fn, 50);
const cancelIdle = (id: number) => typeof cancelIdleCallback === 'function' ? cancelIdleCallback(id) : clearTimeout(id);
/** Build the wall off-screen in idle slices (one row per slice, each laid out inside its own slice), then park it
 *  with content-visibility:hidden: not focusable, not painted, but its layout is kept, so opening only has to paint. */
function schedulePrebuild() {
    if (route() !== 'choose' || reducedMotion()) { dropPrebuilt(); return; }
    if (loading || failed || overviewEl || deckSource !== rows) return;
    if (prebuilt && prebuilt.key === overviewKey()) return;
    const plan = overviewPlan();
    if (!plan) { dropPrebuilt(); return; }
    dropPrebuilt();
    const el = overviewShell(plan); el.classList.add('is-pre'); el.setAttribute('aria-hidden', 'true');
    el.querySelector('#overview-close')!.setAttribute('tabindex', '-1');
    const build: OverviewBuild = prebuilt = { key: plan.key, el, rows: plan.rows, done: 0, job: 0 };
    const plane = el.querySelector<HTMLElement>('.overview-plane')!;
    const step = (d?: IdleDeadline) => {
        if (prebuilt !== build) return;
        if (!el.isConnected) document.body.append(el);
        // Unfocusable until opened (tabindex is not a style input, so restoring it later restyles nothing).
        do { plane.insertAdjacentHTML('beforeend', build.rows[build.done++].replaceAll('<button type="button" class', '<button type="button" tabindex="-1" data-tab class')); void plane.offsetHeight; }
        while (build.done < build.rows.length && d && d.timeRemaining() > 6);
        if (build.done < build.rows.length) build.job = idle(step);
        else build.job = idle(() => {
            if (prebuilt !== build) return;
            // Same setup openOverview does, done now: canvas geometry, top name centred, focal card chosen.
            const canvas = build.canvas = startOverviewCanvas(el, false, onOverviewDrag, true);
            const top = availableCards()[0]?.name, prev = plane.style.transform;
            plane.style.transform = 'none';
            const P = plane.getBoundingClientRect(), mid = { x: P.x + P.width / 2, y: P.y + P.height / 2 };
            const C = visibleOverviewCard(el, top, mid).getBoundingClientRect();
            canvas.panBy(mid.x - C.x - C.width / 2, mid.y - C.y - C.height / 2);
            build.focal = visibleOverviewCard(el, top, mid);
            plane.style.transform = prev;
            build.job = idle(() => { if (prebuilt === build) el.classList.add('is-parked'); });
        });
    };
    build.job = idle(step);
}
function takePrebuilt(key: string) {
    const b = prebuilt;
    if (!b || b.key !== key || b.done < b.rows.length || !b.el.classList.contains('is-parked')) { dropPrebuilt(); return null; }
    prebuilt = null; return b;
}
function openOverview() {
    if (overviewEl && camera) {
        if (!morphLive()) measureCamera(visibleOverviewCard(overviewEl));
        camera.target=1; overviewCanvas?.setActive(false); runCamera();
        const el = overviewEl; requestAnimationFrame(() => { if (overviewEl === el && camera?.target === 1) el.classList.add('is-revealed'); });
        if (!history.state?.overview) history.pushState({ overview: 1 }, '', location.href);
        return;
    }
    const top = document.querySelector<HTMLElement>('.swipe-card.is-top');
    const pre = takePrebuilt(overviewKey());
    let el = pre?.el;
    if (el) {
        el.classList.remove('is-pre', 'is-parked'); el.removeAttribute('aria-hidden');
        el.querySelector('#overview-close')!.removeAttribute('tabindex');
        el.querySelectorAll('[data-tab]').forEach(b => { b.removeAttribute('tabindex'); b.removeAttribute('data-tab'); });
    }
    else {
        const plan = overviewPlan();
        if (!plan) return;
        el = overviewShell(plan);
        el.querySelector<HTMLElement>('.overview-plane')!.innerHTML = plan.rows.join('');
        document.body.append(el);
    }
    document.body.classList.add('overview-lock');
    lockY = scrollY; overviewEl = el;
    if (pre?.canvas && pre.focal) { overviewCanvas = pre.canvas; overviewCanvas.resume(); measureCamera(pre.focal); }
    else {
    overviewCanvas = startOverviewCanvas(el, reducedMotion(), onOverviewDrag);
    // Bring an instance of the top name to the screen centre before measuring, so the camera pulls straight back from it.
    {
        const plane = el.querySelector<HTMLElement>('.overview-plane')!, prev = plane.style.transform;
        plane.style.transform = 'none';
        const P = plane.getBoundingClientRect(), C = visibleOverviewCard(el, top?.dataset.name).getBoundingClientRect();
        overviewCanvas.panBy(P.x + P.width / 2 - C.x - C.width / 2, P.y + P.height / 2 - C.y - C.height / 2);
        plane.style.transform = prev;
    }
    measureCamera(visibleOverviewCard(el, top?.dataset.name));
    }
    drawCamera(); runCamera();
    const opened = el;
    // focus() forces a full style/layout pass; inside the next frame that pass is already being paid for.
    requestAnimationFrame(() => { opened.classList.add('is-revealed'); if (overviewEl === opened) opened.querySelector<HTMLElement>('#overview-close')!.focus({ preventScroll: true }); });
    history.pushState({ overview: 1 }, '', location.href);
    el.querySelector<HTMLElement>('#overview-close')!.onclick = () => closeOverview();
    el.onclick = e => { const b = (e.target as HTMLElement).closest<HTMLElement>('.overview-card'); if (b) closeOverview(b.dataset.name!, b); };
}
/** Card-click close: swap in only the stack (what the morph measures); the full render() waits until the camera lands. */
let pendingRender = false;
function swapStack() {
    const tpl = document.createElement('template'); tpl.innerHTML = choosePage();
    for (const sel of ['.swipe-stack', '.deck-meta']) { const next = tpl.content.querySelector(sel), cur = document.querySelector(sel); if (next && cur) cur.replaceWith(next); }
    document.getElementById('overview-open')?.addEventListener('click', openOverview);
    pendingRender = true;
}
function flushRender() { if (pendingRender) { pendingRender = false; if (!overviewEl) { const f = document.activeElement?.id; render(); if (f) document.getElementById(f)?.focus({ preventScroll: true }); } } }
function closeOverview(name?: string, clicked?: HTMLElement) {
    if (!overviewEl || !camera) return;
    hideDragHint(); overviewCanvas?.setActive(false);
    if (camera.target === 0) return;
    // Mid-flight reversal keeps the same geometry, position and velocity.
    if (camera.p === 1 || name || !morphLive()) {
        // Without a choice, land from whatever card is nearest the centre (after a drag the top name may be far away);
        // the morph is gone; the real top card flies back itself.
        if (name) { pinned=name; decisions=decisions.filter(d => d.person.name!==name); swapStack(); }
        // The real top card flies back, so land on the nearest instance of its own name.
        measureCamera(clicked ?? visibleOverviewCard(overviewEl, availableCards()[0]?.name));
    }
    overviewEl.classList.remove('is-settled', 'is-revealed');
    if (history.state?.overview) { ignorePop = true; history.back(); }
    camera.target=0; drawCamera(); runCamera();
}
function decide(keep: boolean) {
    if (deciding || loading || failed || route() !== 'choose') return;
    const person = availableCards()[0];
    const card = document.querySelector<HTMLElement>('.swipe-card.is-top');
    if (!person || !card) return;
    deciding = true;
    decisions.push({ person, keep });
    if (person.name === pinned) pinned = null;
    if (keep) {
        selected.set(person.name, person);
        saveShortlist();
        if (speechEnabled) speak(person.name);
    }
    if (reducedMotion()) { render(); return; }
    card.style.transition = 'transform 340ms ease-in, opacity 340ms ease-in';
    card.querySelector<HTMLElement>(keep ? '.stamp-keep' : '.stamp-skip')!.style.opacity = '1';
    if (keep) {
        const target = document.getElementById('choose-shortlist')!.getBoundingClientRect();
        const rect = card.getBoundingClientRect();
        card.style.transform = `translate(${target.x + target.width / 2 - rect.x - rect.width / 2}px, ${target.y - rect.y + 30}px) scale(.15) rotate(12deg)`;
    } else card.style.transform = `translate(${-window.innerWidth}px, 60px) rotate(-24deg)`;
    card.style.opacity = '0';
    promoteStack();
    window.setTimeout(() => { if (card.isConnected) { render(); revealLastCard(); } }, 350);
}
const stackPose = (d: number) => `translateY(${d * 10}px) scale(${1 - d * .045})`;
/** Cards behind slide one slot forward on the compositor while the top card leaves; render() then swaps in identical DOM. */
function promoteStack() {
    document.querySelectorAll<HTMLElement>('.swipe-card.is-behind').forEach(c => {
        const d = Number(c.style.getPropertyValue('--depth'));
        const opts = { duration: 330, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' as const };
        c.animate([{ transform: stackPose(d) }, { transform: stackPose(d - 1) }], opts);
        c.animate([{ opacity: Math.min(1, d) * .85 }, { opacity: Math.min(1, d - 1) * .85 }], { ...opts, pseudoElement: '::after' });
    });
}
function revealLastCard() {
    const last = document.querySelector<HTMLElement>('.swipe-card[style*="--depth:3"]');
    last?.animate([{ opacity: 0, transform: stackPose(4) }, { opacity: 1, transform: stackPose(3) }], { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' });
}
function undoDecision() {
    if (route() !== 'choose') return;
    const last = decisions.pop();
    if (!last) return;
    if (last.keep) { selected.delete(last.person.name); saveShortlist(); }
    render();
}
function bindSwipe() {
    document.getElementById('choose-filters-toggle')?.addEventListener('click', () => {
        chooseFiltersOpen = !chooseFiltersOpen;
        document.getElementById('choose-filters-toggle')!.setAttribute('aria-expanded', String(chooseFiltersOpen));
        document.getElementById('choose-filters-toggle')!.lastElementChild!.textContent = chooseFiltersOpen ? '−' : '+';
        document.getElementById('choose-filters')!.classList.toggle('is-open', chooseFiltersOpen);
    });
    document.getElementById('choose-popularity')?.addEventListener('change', e => { choosePopularity = (e.target as HTMLSelectElement).value as PopularityTier; save('choose-popularity', choosePopularity); resetDeck(); render(); });
    document.getElementById('choose-easy')?.addEventListener('change', e => { chooseEasy = (e.target as HTMLInputElement).checked; resetDeck(); render(); });
    document.getElementById('overview-open')?.addEventListener('click', openOverview);
    document.getElementById('skip')?.addEventListener('click', () => decide(false));
    document.getElementById('keep')?.addEventListener('click', () => decide(true));
    document.getElementById('undo')?.addEventListener('click', undoDecision);
    document.getElementById('play')?.addEventListener('click', () => { const p = availableCards()[0]; if (p) speak(p.name); });
    document.getElementById('restart')?.addEventListener('click', () => { resetDeck(); render(); });
    document.getElementById('review-shortlist')?.addEventListener('click', () => { const target = document.getElementById('choose-shortlist')!; target.scrollIntoView({ behavior: reducedMotion() ? 'instant' : 'smooth', block: 'start' }); target.focus({ preventScroll: true }); });
    document.getElementById('choose-year')?.addEventListener('change', e => {
        const input = e.target as HTMLInputElement;
        if (!input.checkValidity()) { input.reportValidity(); return; }
        year = Number(input.value); void load();
    });
    document.querySelectorAll<HTMLInputElement>('[name="choose-gender"]').forEach(input => input.onchange = () => { gender = input.value as Person['gender'] | 'all' | 'unisex'; void load(); });
    document.getElementById('choose-initial')?.addEventListener('change', e => { chooseInitial = (e.target as HTMLSelectElement).value; save('choose-initial', chooseInitial); resetDeck(); render(); });
    document.getElementById('choose-order')?.addEventListener('change', e => { chooseOrder = (e.target as HTMLSelectElement).value; save('choose-order', chooseOrder); resetDeck(); render(); });
    const card = document.querySelector<HTMLElement>('.swipe-card.is-top');
    if (!card) return;
    let drag: { id: number; x: number; y: number; time: number; lastX: number; lastTime: number; velocity: number } | null = null;
    const spring = () => {
        card.style.transition = reducedMotion() ? 'none' : 'transform 500ms cubic-bezier(.2,1.5,.45,1)';
        card.style.transform = '';
        card.querySelectorAll<HTMLElement>('.stamp-keep,.stamp-skip').forEach(stamp => stamp.style.opacity = '0');
    };
    card.onpointerdown = e => {
        if (deciding || !e.isPrimary || e.button !== 0 || (e.target as HTMLElement).closest('button')) return;
        drag = { id: e.pointerId, x: e.clientX, y: e.clientY, time: performance.now(), lastX: e.clientX, lastTime: performance.now(), velocity: 0 };
        card.setPointerCapture(e.pointerId); card.style.transition = 'none';
    };
    card.onpointermove = e => {
        if (!drag || drag.id !== e.pointerId) return;
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y, now = performance.now();
        drag.velocity = (e.clientX - drag.lastX) / Math.max(1, now - drag.lastTime);
        drag.lastX = e.clientX; drag.lastTime = now;
        card.style.transform = `translate(${dx}px, ${dy}px) rotate(${reducedMotion() ? 0 : dx / card.offsetWidth * 18}deg)`;
        card.querySelector<HTMLElement>('.stamp-keep')!.style.opacity = String(Math.min(1, Math.max(0, dx / (card.offsetWidth * .3))));
        card.querySelector<HTMLElement>('.stamp-skip')!.style.opacity = String(Math.min(1, Math.max(0, -dx / (card.offsetWidth * .3))));
    };
    const release = (e: PointerEvent, cancel: boolean) => {
        if (!drag || drag.id !== e.pointerId) return;
        const dx = e.clientX - drag.x;
        const fast = performance.now() - drag.lastTime < 100 && Math.abs(drag.velocity) > .65 && Math.sign(drag.velocity) === Math.sign(dx);
        drag = null;
        if (card.hasPointerCapture(e.pointerId)) card.releasePointerCapture(e.pointerId);
        if (!cancel && (Math.abs(dx) >= card.offsetWidth * .3 || (Math.abs(dx) > 35 && fast))) decide(dx > 0);
        else spring();
    };
    card.onpointerup = e => release(e, false);
    card.onpointercancel = e => release(e, true);
    card.onlostpointercapture = () => { if (drag) { drag = null; spring(); } };
}
window.addEventListener('keydown', e => {
    if (overviewEl) { if (e.key === 'Escape') { e.preventDefault(); closeOverview(); } return; }
    if (route() !== 'choose' || (e.target instanceof HTMLElement && (e.target.closest('input,select,textarea,summary,#choose-filters-toggle,[contenteditable="true"]'))) || e.altKey || e.metaKey || e.repeat) return;
    if (e.key === 'Backspace' || e.key.toLowerCase() === 'u' || (e.ctrlKey && e.key.toLowerCase() === 'z')) { e.preventDefault(); undoDecision(); }
    else if (!e.ctrlKey && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); decide(e.key === 'ArrowRight'); }
    else if (!e.ctrlKey && e.code === 'Space') { e.preventDefault(); const p = availableCards()[0]; if (p) speak(p.name); }
});
function render() {
    document.querySelectorAll<HTMLDetailsElement>('details[data-meaning-disclosure]').forEach(d => {
        const key = d.dataset.meaningDisclosure!;
        if (d.open) meaningOpenDetails.add(key);
        else meaningOpenDetails.delete(key);
    });
    deciding = false; pendingRender = false;
    const t = messages[locale], current = route();
    if (current === 'similar' && meta) initSimilar(location.hash, meta.years, render);
    document.documentElement.lang = locale === 'zh' ? 'zh-CN' : 'en';
    document.title = current === 'similar' ? `${locale === 'zh' ? '发现同风格英文名' : 'Similar style names'} · ${t.brand}` : current === 'batch' ? `${locale === 'zh' ? '班级与团队英文名' : 'Class and team names'} · ${t.brand}` : current === '' ? `${t.brand} · ${t.title.replace(/[。.]$/, '')}` : `${t[current as 'choose'] || t.home} · ${t.brand}`;
    app.innerHTML = `<header><a class="brand" href="#/"><span class="brand-icon" aria-hidden="true"><svg viewBox="0 0 64 64" width="36" height="36"><rect x="16" y="6" width="36" height="46" rx="7" class="bi-back" transform="rotate(10 34 29)"/><rect x="10" y="12" width="36" height="46" rx="7" class="bi-front"/><path d="M19 47V35a6 6 0 0 1 12 0v12" class="bi-n"/><circle cx="37" cy="45" r="3" class="bi-dot"/></svg></span>${t.brand}</a><button id="locale" class="locale" aria-label="${locale === 'en' ? '切换中文' : 'Switch to English'}">${locale === 'en' ? '中文' : 'English'}</button></header><nav aria-label="${t.brand}">${(['', 'choose', 'browser', 'compare', 'audit', 'check'] as const).map(r => `<a href="#/${r}" ${current === r ? 'aria-current="page"' : ''}>${r ? t[r] : t.home}</a>`).join('')}</nav><main>${!meta ? `<p role="${failed ? 'alert' : 'status'}">${failed ? t.error : t.loading}</p>${failed ? `<button id="retry-meta">${t.retry}</button>` : ''}` : current === '' ? `<section class="hero"><div class="hero-colophon"><span>${t.eyebrow}</span><span>SSA · ${meta.years[0]}–${meta.years[1]}</span></div><h1>${t.title}</h1><p class="intro">${t.intro}</p><a class="primary" href="#/choose">${t.choose} <span aria-hidden="true">↗</span></a><div class="hero-secondary"><a class="audit-hero-link" href="#/audit">${locale === 'zh' ? '已有英文名？做个体检 →' : 'Already have an English name? Check it →'}</a><a class="audit-hero-link" href="#/batch">${locale === 'zh' ? '班级与团队批量分配 →' : 'Assign names to a group →'}</a></div><div class="word-art" aria-hidden="true"><span>Oliver</span><span>Charlotte</span><span>James</span><span>Emma</span><span>You.</span></div></section><section class="method"><h2>${t.method}</h2><div class="steps">${(['one', 'two', 'three'] as const).map((key, i) => `<article><span class="step-number">0${i + 1}</span><h3>${t[key]}</h3><p>${t[`${key}Text`]}</p></article>`).join('')}</div></section>` : current === 'check' ? `<section class="panel check-panel"><p class="eyebrow">${t.check}</p><h1>${t.handle}</h1><ol class="handle-steps muted"><li>${t.handleStep1}</li><li>${t.handleStep2}</li><li>${t.handleStep3}</li></ol>${selected.size ? `<fieldset class="handle-shortlist"><legend>${t.quickFill}</legend><div>${[...selected.values()].map(p => `<button type="button" data-fill="${esc(p.name)}">${esc(p.name)}</button>`).join('')}</div></fieldset>` : ''}<form id="handle-form"><label>${t.handleLabel}<input id="handle" required pattern="[A-Za-z0-9_.]{1,30}" maxlength="30" value="${esc(handle)}" autocomplete="off" title="${t.invalid}"></label><button class="primary">${t.checkName}</button></form><div id="profile-links" aria-live="polite"></div></section>${shortlist()}` : current === 'batch' ? batchPage(locale, meta.years) : current === 'similar' ? similarPage(locale, meta.years, new Set(selected.keys())) : current === 'audit' ? renderAudit() : current === 'compare' ? comparePage() : current === 'choose' ? choosePage() : `<div class="page-title"><div><p class="eyebrow">${current === 'choose' ? '01 — 02 — 03' : 'SSA / ' + year}</p><h1>${t[current as 'choose']}</h1></div><button id="reset">${t.reset}</button></div><p class="muted guidance">${t.oneText} ${t.twoText} ${t.threeText}</p><section class="panel">${form()}${browseModeSwitcher(browseMode, locale)}${browseMode === 'meaning' ? meaningForm(meaningInput, locale) : browseMode === 'sibling' ? siblingForm() : phoneticForm()}${browseMode === 'sibling' ? '' : browseMode === 'meaning' ? '<details class="meaning-surname" data-meaning-disclosure="surname"' + (meaningOpenDetails.has('surname') ? ' open' : '') + '><summary>' + (locale === 'zh' ? '搭配中文姓氏' : 'Pair with a Chinese surname') + (surnameInput.trim() ? esc((locale === 'zh' ? '：' : ': ') + surnameInput.trim()) : '') + '</summary>' + surnameForm(surnameInput, phoneticReady, locale) + '</details>' : surnameForm(surnameInput, phoneticReady, locale)}</section><div class="workspace"><section class="panel results"><div class="section-heading"><h2>${shortlistOnly ? t.selected : (browseMode === 'sibling' && siblingInput.trim()) ? (locale === 'zh' ? '按搭配协调度排序' : 'Sorted by how well they pair') : (browseMode === 'meaning' && meaningInput.trim()) ? meaningText[locale].sorted : (browseMode === 'phonetic' && phoneticInput.trim()) ? phoneticText[locale].sorted : t.results}</h2>${current === 'choose' ? `<button id="show-selected">${shortlistOnly ? t.back : `${t.selected} (${selected.size})`}</button>` : ''}</div>${browseMode === 'meaning' && meaningInput.trim() && !shortlistOnly ? '<details class="meaning-speech" data-meaning-disclosure="speech"' + (meaningOpenDetails.has('speech') ? ' open' : '') + '><summary>' + (locale === 'zh' ? '发音选项' : 'Pronunciation options') + '</summary>' + speechSettings() + '</details>' : speechSettings()}${shortlistOnly ? shortlist() : `${`<fieldset class="letters"><legend>${t.initial}</legend><div>${['', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(l => `<button data-letter="${l}" aria-pressed="${initial === l}">${l || t.all}</button>`).join('')}</div></fieldset><div class="popularity-filters">${popularityControl('browse-popularity', browsePopularity)}<label class="easy-filter"><input id="browse-easy" type="checkbox" ${browseEasy ? 'checked' : ''}> ${easyLabel()}</label></div>${popularityNote()}`}${results(current === 'browser')}`}</section>${shortlist()}</div>`}</main>${meta ? `<footer><a href="${esc(meta.url)}" target="_blank" rel="noopener noreferrer">${t.data} ${meta.years[0]}–${meta.years[1]}</a><p>${t.about}</p></footer>` : ''}`;
    bind();
    idle(schedulePrebuild);
}
function bind() {
    if (route() === 'batch' && meta) bindBatch(locale, render);
    if (route() === 'similar' && meta) bindSimilar(locale, meta.years, [...selected.keys()], render);
    if (route() === 'choose') bindSwipe();
    document.querySelector<HTMLDetailsElement>('.speech')?.addEventListener('toggle', e => { speechOpen = (e.target as HTMLDetailsElement).open; });
    const on = (id: string, fn: (e: Event) => void, event = 'click') => document.getElementById(id)?.addEventListener(event, fn);
    on('locale', () => { locale = locale === 'en' ? 'zh' : 'en'; save('locale', locale); render(); });
    on('retry-meta', () => { void start(); });
    on('audit-form', e => { e.preventDefault(); const data = new FormData(e.target as HTMLFormElement); const name = normalizeName(String(data.get('name') ?? '')); if (!name) return; const rawYear = String(data.get('year') ?? ''); const y = /^\d{4}$/.test(rawYear) ? Number(rawYear) : null; const surname = String(data.get('surname') ?? '').trim().slice(0,10); surnameInput = surname; save('surname', surname); auditAdded = false; const hash = buildAuditHash({name, year:y, surname}); if (location.hash === hash) { ensureNames(); render(); } else location.hash = hash; }, 'submit');
    on('audit-retry', () => { trendFailed = false; void ensureCompareData(); });
    on('audit-birth-retry', () => { const y = parseAuditHash(location.hash).year; if (y) { auditBirthFailed.delete(y); void ensureAuditYear(y); render(); } });
    on('audit-copy', async () => { try { const url = new URL(location.href); url.search = ''; await navigator.clipboard.writeText(url.toString()); const b = document.getElementById('audit-copy'); if (b) b.textContent = locale === 'zh' ? '已复制' : 'Copied'; } catch { /* Clipboard may be unavailable. */ } });
    on('audit-add', () => { const name = parseAuditHash(location.hash).name; const existing = normalizeCompareNames([...activeCompareNames(), ...selected.keys()], MAX_COMPARE).filter(n => n.toLowerCase() !== name.toLowerCase()); const names = normalizeCompareNames([...existing.slice(0, MAX_COMPARE - 1), name], MAX_COMPARE); compareShared = null; compareSharedImported = false; compareNames = names; compareCustomTouched = true; auditAdded = true; render(); });

    on('query', e => { e.preventDefault(); const data = new FormData(e.target as HTMLFormElement); year = Number(data.get('year')); gender = data.get('gender') as Person['gender'] | 'all' | 'unisex'; shortlistOnly = false; void load(); }, 'submit');
    const surname = document.querySelector<HTMLInputElement>('#surname-input');
    const updateSurname = () => { if (!surname || surnameComposing) return; surnameInput = surname.value; save('surname', surnameInput); if (surnameInput.trim()) void ensureDictionary(); renderPreservingInput(); };
    surname?.addEventListener('compositionstart', () => { surnameComposing = true; });
    surname?.addEventListener('compositionend', () => { surnameComposing = false; updateSurname(); });
    surname?.addEventListener('input', updateSurname);
    on('surname-clear', () => { surnameInput = ''; try { localStorage.removeItem('surname'); } catch { /* Storage can be disabled. */ } render(); document.getElementById('surname-input')?.focus(); });
    document.querySelectorAll<HTMLButtonElement>('[data-surname-example]').forEach(b => b.onclick = () => { surnameInput = b.dataset.surnameExample!; save('surname', surnameInput); void ensureDictionary(); render(); });
    const phonetic = document.querySelector<HTMLInputElement>('#phonetic-input');
    const updatePhonetic = () => { if (!phonetic || composing) return; phoneticInput = phonetic.value; phoneticVisible = 12; if (phoneticInput.trim()) void ensureDictionary(); renderPreservingInput(); };
    phonetic?.addEventListener('compositionstart', () => { composing = true; });
    phonetic?.addEventListener('compositionend', () => { composing = false; updatePhonetic(); });
    phonetic?.addEventListener('input', updatePhonetic);
    on('phonetic-clear', () => { phoneticInput = ''; phoneticVisible = 12; render(); document.getElementById('phonetic-input')?.focus(); });
    on('phonetic-more', () => { phoneticVisible += 12; render(); });
    document.querySelectorAll<HTMLButtonElement>('[data-example]').forEach(b => b.onclick = () => { phoneticInput = b.dataset.example!; phoneticVisible = 12; void ensureDictionary(); render(); });
    document.querySelectorAll<HTMLButtonElement>('[data-browse-mode]').forEach(b => b.onclick = () => {
        const nextMode = b.dataset.browseMode as BrowseRecommendMode;
        if (nextMode === browseMode) return;
        browseMode = nextMode;
        if (browseMode === 'meaning') void ensureMeaningData();
        if (browseMode === 'sibling') void ensureSiblingTrends();
        render();
    });
    const siblingEl = document.querySelector<HTMLInputElement>('#sibling-input');
    const updateSibling = () => { if (!siblingEl || siblingComposing) return; siblingInput = siblingEl.value; siblingVisible = 12; if (siblingInput.trim()) void ensureSiblingTrends(); renderPreservingInput(); };
    siblingEl?.addEventListener('compositionstart', () => { siblingComposing = true; });
    siblingEl?.addEventListener('compositionend', () => { siblingComposing = false; updateSibling(); });
    siblingEl?.addEventListener('input', updateSibling);
    document.getElementById('sibling-avoid')?.addEventListener('change', e => { siblingAvoidInitial = (e.target as HTMLInputElement).checked; siblingVisible = 12; render(); });
    on('sibling-clear', () => { siblingInput = ''; siblingVisible = 12; render(); document.getElementById('sibling-input')?.focus(); });
    on('sibling-more', () => { siblingVisible += 12; render(); });
    on('sibling-retry', () => { trendFailed = false; void ensureSiblingTrends(); render(); });
    document.querySelectorAll<HTMLButtonElement>('[data-sibling-example]').forEach(b => b.onclick = () => { siblingInput = b.dataset.siblingExample!; siblingVisible = 12; void ensureSiblingTrends(); render(); });
    const meaningEl = document.querySelector<HTMLInputElement>('#meaning-input');
    const updateMeaning = () => { if (!meaningEl || meaningComposing) return; meaningInput = meaningEl.value; meaningVisible = 12; if (meaningInput.trim()) void ensureMeaningData(); renderPreservingInput(); };
    meaningEl?.addEventListener('compositionstart', () => { meaningComposing = true; });
    meaningEl?.addEventListener('compositionend', () => { meaningComposing = false; updateMeaning(); });
    meaningEl?.addEventListener('input', updateMeaning);
    on('meaning-clear', () => { meaningInput = ''; meaningVisible = 12; render(); document.getElementById('meaning-input')?.focus(); });
    on('meaning-more', () => { meaningVisible += 12; render(); });
    on('meaning-retry', () => { meaningFailed = false; void ensureMeaningData(); render(); });
    document.querySelectorAll<HTMLButtonElement>('[data-meaning-example]').forEach(b => b.onclick = () => { meaningInput = b.dataset.meaningExample!; meaningVisible = 12; void ensureMeaningData(); render(); });
    document.querySelectorAll<HTMLButtonElement>('[data-add-compare]').forEach(b => b.onclick = () => {
        const name = b.dataset.addCompare!;
        const g = (b.dataset.gender === 'female' ? 'female' : 'male') as Person['gender'];
        if (!selected.has(name)) {
            const found = similarPeople().find(p => p.name === name && p.gender === g) ?? rows.find(p => p.name === name && p.gender === g) ?? rows.find(p => p.name === name) ?? { name, gender: g, occurrences: 0, rank: 0 };
            selected.set(name, found);
            saveShortlist();
        }
        compareNames = normalizeCompareNames([...activeCompareNames(), name], MAX_COMPARE);
        compareCustomTouched = true;
        render();
    });
    on('retry', () => { void load(); });
    on('more', () => { visible += 100; render(); });
    on('prev', () => { page--; render(); });
    on('next', () => { page++; render(); });
    on('first', () => { page = 0; render(); });
    on('last', () => { page = Math.ceil(browseFiltered().length / 10) - 1; render(); });
    document.getElementById('browse-popularity')?.addEventListener('change', e => { browsePopularity = (e.target as HTMLSelectElement).value as PopularityTier; save('browse-popularity', browsePopularity); resetBrowseVisible(); render(); });
    document.getElementById('browse-easy')?.addEventListener('change', e => { browseEasy = (e.target as HTMLInputElement).checked; resetBrowseVisible(); render(); });
    on('reset', () => { year = Math.min(2025, meta.years[1]); gender = 'male'; initial = ''; browsePopularity = 'all'; save('browse-popularity', browsePopularity); resetBrowseVisible(); phoneticInput = ''; meaningInput = ''; siblingInput = ''; siblingAvoidInitial = true; meaningVisible = 12; selected.clear(); saveShortlist(); shortlistOnly = false; void load(); });
    on('show-selected', () => { shortlistOnly = !shortlistOnly; render(); });
    document.querySelectorAll<HTMLButtonElement>('[data-letter]').forEach(b => b.onclick = () => { initial = b.dataset.letter!; resetBrowseVisible(); render(); });
    document.querySelectorAll<HTMLButtonElement>('[data-select]').forEach(b => b.onclick = () => {
        const name = b.dataset.select!;
        if (selected.has(name))
            selected.delete(name);
        else {
            const g = (b.dataset.gender === 'female' ? 'female' : 'male') as Person['gender']; selected.set(name, similarPeople().find(p => p.name === name && (!b.dataset.gender || p.gender === b.dataset.gender)) ?? rows.find(p => p.name === name && (!b.dataset.gender || p.gender === b.dataset.gender)) ?? { name, gender: g, occurrences: 0, rank: 0 });
            if (speechEnabled)
                speak(name);
        }
        saveShortlist();
        render();
    });
    document.querySelectorAll<HTMLButtonElement>('[data-remove]').forEach(b => b.onclick = () => { selected.delete(b.dataset.remove!); saveShortlist(); render(); });
    document.querySelectorAll<HTMLButtonElement>('[data-speak]').forEach(b => { b.disabled = !synth; b.onclick = () => speak(b.dataset.speak!, { slow: b.hasAttribute('data-speak-slow'), withSurname: b.hasAttribute('data-speak-surname') }); });
    bindVoiceModes();
    document.querySelectorAll<HTMLButtonElement>('[data-handle]').forEach(b => b.onclick = () => { handle = b.dataset.handle!.toLowerCase(); location.hash = '/check'; if (route() === 'check') {
        render();
        profileLinks();
    } });
    document.querySelectorAll<HTMLButtonElement>('[data-fill]').forEach(b => b.onclick = () => {
        const input = document.getElementById('handle') as HTMLInputElement;
        input.value = b.dataset.fill!.toLowerCase();
        handle = '';
        document.getElementById('profile-links')!.innerHTML = '';
        input.focus();
    });
    on('speech-enabled', e => { speechEnabled = (e.target as HTMLInputElement).checked; }, 'change');
    on('speech-lang', e => { speechLang = (e.target as HTMLSelectElement).value; voiceURI = ''; updateSpeech(); }, 'change');
    on('speech-voice', e => { voiceURI = (e.target as HTMLSelectElement).value; }, 'change');
    on('handle-form', e => { e.preventDefault(); handle = (document.getElementById('handle') as HTMLInputElement).value; profileLinks(); }, 'submit');
    if (route() === 'check' && handle)
        profileLinks();

    document.querySelectorAll<HTMLAnchorElement>('[data-open-compare="shortlist"]').forEach(a => a.onclick = () => {
        if (compareShared) {
            compareShared = null;
            compareSharedImported = false;
            history.replaceState(null, '', location.pathname + '#/compare');
        }
        compareCustomTouched = false;
        compareAddError = '';
        compareFocused = null;
        compareInspectYear = null;
    });

    if (route() === 'compare') {
        const yearInput = document.getElementById('compare-year') as HTMLInputElement | null;
        yearInput?.addEventListener('change', () => {
            if (!yearInput.checkValidity()) { yearInput.reportValidity(); return; }
            year = Number(yearInput.value);
            compareInspectYear = year;
            void ensureCompareData();
            render();
        });
        document.querySelectorAll<HTMLInputElement>('[name="compare-gender"]').forEach(input => input.onchange = () => {
            compareGender = input.value as CompareGender;
            render();
        });
        on('compare-retry', () => { trendFailed = false; void ensureCompareData(); });
        on('compare-share', () => {
            const url = buildShareUrl(location.href, { names: activeCompareNames(), year, gender: compareGender });
            const btn = document.getElementById('compare-share');
            if (btn) btn.dataset.shareUrl = url;
            const finish = () => {
                compareShareCopied = true;
                window.clearTimeout(compareShareTimer);
                compareShareTimer = window.setTimeout(() => { compareShareCopied = false; if (route() === 'compare') render(); }, 2500);
                render();
                const updatedBtn = document.getElementById('compare-share');
                if (updatedBtn) updatedBtn.dataset.shareUrl = url;
            };
            if (navigator.clipboard?.writeText) {
                navigator.clipboard.writeText(url).then(finish, finish);
            } else {
                finish();
            }
        });
        on('compare-import-shared', () => {
            if (!compareShared || !trendDataset) return;
            const yearData = compareYearCache.get(year);
            for (const name of compareShared.names) {
                if (selected.has(name)) continue;
                const g = resolveNameGender(name, compareGender, trendDataset);
                const row = yearData?.[g].get(name.toLowerCase());
                selected.set(name, row ?? { name, gender: g, rank: 1, occurrences: 0 });
            }
            saveShortlist();
            compareSharedImported = true;
            render();
        });
        on('compare-exit-shared', () => {
            compareShared = null;
            compareSharedImported = false;
            compareCustomTouched = false;
            compareAddError = '';
            compareFocused = null;
            compareInspectYear = null;
            history.replaceState(null, '', location.pathname + '#/compare');
            render();
        });
        document.querySelectorAll<HTMLButtonElement>('[data-compare-remove]').forEach(b => b.onclick = () => {
            const target = b.dataset.compareRemove!.toLowerCase();
            if (compareShared) {
                compareShared = { ...compareShared, names: compareShared.names.filter(n => n.toLowerCase() !== target) };
            } else {
                compareNames = activeCompareNames().filter(n => n.toLowerCase() !== target);
                compareCustomTouched = true;
            }
            if (compareFocused?.toLowerCase() === target) compareFocused = null;
            compareAddError = '';
            render();
        });
        document.querySelectorAll<HTMLButtonElement>('[data-compare-add]').forEach(b => b.onclick = () => {
            const name = b.dataset.compareAdd!;
            const next = normalizeCompareNames([...activeCompareNames(), name], MAX_COMPARE);
            if (compareShared) compareShared = { ...compareShared, names: next };
            else { compareNames = next; compareCustomTouched = true; }
            compareAddError = '';
            render();
        });
        on('compare-add-form', e => {
            e.preventDefault();
            const input = document.getElementById('compare-add-input') as HTMLInputElement | null;
            if (!input) return;
            const clean = normalizeName(input.value);
            const c = compareMessages[locale];
            if (!clean) { compareAddError = c.notFound; render(); return; }
            const currentNames = activeCompareNames();
            if (currentNames.some(n => n.toLowerCase() === clean.toLowerCase())) {
                compareAddError = c.alreadyAdded; render(); return;
            }
            if (trendDataset) {
                const lower = clean.toLowerCase();
                const matchKey =
                    Object.keys(trendDataset.male).find(k => k.toLowerCase() === lower) ??
                    Object.keys(trendDataset.female).find(k => k.toLowerCase() === lower);
                if (!matchKey) { compareAddError = c.notFound; render(); return; }
                const next = normalizeCompareNames([...currentNames, matchKey], MAX_COMPARE);
                if (compareShared) compareShared = { ...compareShared, names: next };
                else { compareNames = next; compareCustomTouched = true; }
            }
            compareAddError = '';
            render();
        }, 'submit');
        document.querySelectorAll<HTMLButtonElement>('[data-compare-preset]').forEach(b => b.onclick = () => {
            const presetNames = normalizeCompareNames(b.dataset.comparePreset!.split(','), MAX_COMPARE);
            if (compareShared) {
                compareShared = null;
                compareSharedImported = false;
                history.replaceState(null, '', location.pathname + '#/compare');
            }
            compareNames = presetNames;
            compareCustomTouched = true;
            compareFocused = null;
            compareAddError = '';
            void ensureCompareData();
            render();
        });
        document.querySelectorAll<HTMLButtonElement>('[data-focus-name]').forEach(b => b.onclick = () => {
            const n = b.dataset.focusName!;
            compareFocused = compareFocused === n ? null : n;
            render();
        });
        document.querySelectorAll<SVGRectElement>('[data-inspect-year]').forEach(rect => {
            const updateInspect = () => {
                const y = Number(rect.dataset.inspectYear);
                if (Number.isInteger(y) && y !== (compareInspectYear ?? year)) {
                    compareInspectYear = y;
                    render();
                }
            };
            rect.addEventListener('click', updateInspect);
            rect.addEventListener('mouseenter', updateInspect);
            rect.addEventListener('keydown', e => {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); updateInspect(); }
            });
        });
        document.querySelectorAll<HTMLButtonElement>('[data-compare-save]').forEach(b => b.onclick = () => {
            const name = b.dataset.compareSave!;
            const g = (b.dataset.gender === 'female' ? 'female' : 'male') as Person['gender'];
            if (selected.has(name)) {
                selected.delete(name);
            } else {
                const row = compareYearCache.get(year)?.[g].get(name.toLowerCase());
                selected.set(name, row ?? { name, gender: g, rank: 1, occurrences: 0 });
            }
            saveShortlist();
            render();
        });
    }
}
function profileLinks() {
    const target = document.getElementById('profile-links');
    if (!target || !/^[A-Za-z0-9_.]{1,30}$/.test(handle))
        return;
    const value = encodeURIComponent(handle);
    target.innerHTML = [['Instagram', `https://www.instagram.com/${value}/`], ['X', `https://x.com/${value}`], ['TikTok', `https://www.tiktok.com/@${value}`], ['GitHub', `https://github.com/${value}`]].map(([platform, url]) => `<a class="profile-link" href="${url}" target="_blank" rel="noopener noreferrer">${platform} <span>@${esc(handle)} ↗</span></a>`).join('');
}
function updateSpeech() {
    // Update only settings so asynchronous voice discovery never discards form edits or focus.
    const details = document.querySelector<HTMLElement>('.speech-panel');
    if (details) {
        const open = details.querySelector('details')?.open ?? speechOpen;
        details.outerHTML = speechSettings();
        document.querySelector<HTMLDetailsElement>('.speech')!.open = open;
        document.querySelector<HTMLDetailsElement>('.speech')!.addEventListener('toggle', e => { speechOpen = (e.target as HTMLDetailsElement).open; });
        bindVoiceModes();
        const enabled = document.querySelector<HTMLInputElement>('#speech-enabled');
        enabled?.addEventListener('change', () => { speechEnabled = enabled.checked; });
        document.querySelector('#speech-lang')?.addEventListener('change', e => { speechLang = (e.target as HTMLSelectElement).value; voiceURI = ''; const a = accentFromLang(speechLang); if (a) { voiceAccent = a; save('voiceAccent', a); } speechNotice = ''; updateSpeech(); });
        document.querySelector('#speech-voice')?.addEventListener('change', e => { voiceURI = (e.target as HTMLSelectElement).value; });
    }
}
function bindVoiceModes() {
    document.querySelectorAll<HTMLButtonElement>('[data-accent]').forEach(b => b.onclick = () => { voiceAccent = b.dataset.accent as Accent; speechLang = voiceAccent; voiceURI = ''; save('voiceAccent', voiceAccent); speechNotice = ''; render(); });
    document.querySelectorAll<HTMLButtonElement>('[data-speed]').forEach(b => b.onclick = () => { voiceSpeed = b.dataset.speed as Speed; save('voiceSpeed', voiceSpeed); render(); });
}
synth?.addEventListener('voiceschanged', () => { voices = synth.getVoices(); updateSpeech(); });
voices = synth?.getVoices() ?? [];
window.addEventListener('hashchange', () => { if (overviewEl) { if (camera) cancelAnimationFrame(camera.frame); clearOverviewMorph(); overviewCanvas?.stop(); overviewCanvas=undefined; overviewEl.remove(); overviewEl=null; camera=undefined; document.body.classList.remove('overview-lock'); document.querySelectorAll<HTMLElement>('main,.swipe-stack').forEach(n => { n.style.transform=''; n.style.opacity=''; n.style.visibility=''; }); } shortlistOnly = false; auditAdded = false; applyBrowserHash(); ensureNames(); render(); });
async function start() {
    failed = false;
    render();
    try {
        meta = await json<Meta>('data/meta.json');
        year = Math.max(meta.years[0], Math.min(2025, meta.years[1]));
        const parsedShare = parseShareParams(location.search, meta.years);
        if (parsedShare) {
            compareShared = parsedShare;
            compareGender = parsedShare.gender;
            if (parsedShare.year !== null) year = parsedShare.year;
            if (!parseAuditHash(location.hash).isAudit && location.hash !== '#/compare') history.replaceState(null, '', location.pathname + location.search + '#/compare');
        }
        applyBrowserHash();
        ensureNames();
        render();
    }
    catch {
        failed = true;
        render();
    }
}
void start();
