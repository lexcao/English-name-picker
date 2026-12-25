// 语音试听的纯逻辑：口音、语速、声音选择、朗读文本。不依赖 DOM。
export type Accent = 'en-US' | 'en-GB';
export type Speed = 'normal' | 'slow';
export type VoiceLike = { name: string; lang: string; voiceURI: string };

export const NORMAL_RATE = 1;
export const SLOW_RATE = 0.6;

export function isAccent(value: unknown): value is Accent { return value === 'en-US' || value === 'en-GB'; }
export function isSpeed(value: unknown): value is Speed { return value === 'normal' || value === 'slow'; }
export function accentLang(accent: Accent): string { return accent; }
export function speechRate(speed: Speed): number { return speed === 'slow' ? SLOW_RATE : NORMAL_RATE; }
export function normalizeLang(lang: string): string { return lang.replace(/_/g, '-').toLowerCase(); }

/** 语言下拉的值若是 en-US / en-GB（含 en_GB 写法），同步为对应口音；其它语言返回 null。 */
export function accentFromLang(lang: string): Accent | null {
  const n = normalizeLang(lang);
  if (n === 'en-us') return 'en-US';
  if (n === 'en-gb') return 'en-GB';
  return null;
}

export function hasAccentVoice(voices: readonly VoiceLike[], accent: Accent): boolean {
  const want = normalizeLang(accent);
  return voices.some(v => normalizeLang(v.lang) === want);
}

/**
 * 选声音：用户指定的声音若语言与口音一致则优先；否则精确匹配口音；
 * 再退到其它英语声音；都没有返回 null（交给浏览器按 utterance.lang 处理）。
 */
export function pickVoice<T extends VoiceLike>(voices: readonly T[], accent: Accent, preferredURI = ''): T | null {
  const want = normalizeLang(accent);
  if (preferredURI) {
    const pref = voices.find(v => v.voiceURI === preferredURI);
    if (pref && normalizeLang(pref.lang) === want) return pref;
  }
  return voices.find(v => normalizeLang(v.lang) === want)
    ?? voices.find(v => normalizeLang(v.lang).startsWith('en'))
    ?? null;
}

/** 朗读文本：英文名；有姓氏拼音时读全名。 */
export function spokenText(name: string, surnamePinyin?: string | null): string {
  const s = (surnamePinyin ?? '').trim().replace(/\s+/g, ' ');
  return s ? `${name.trim()} ${s}` : name.trim();
}

export function accentLabel(accent: Accent, locale: 'zh' | 'en'): string {
  if (locale === 'zh') return accent === 'en-GB' ? '英式英语' : '美式英语';
  return accent === 'en-GB' ? 'British English' : 'American English';
}

/** 声音列表已加载但没有该口音的声音时给出提示；列表为空（尚未加载）时不提示。 */
export function missingAccentMessage(voices: readonly VoiceLike[], accent: Accent, locale: 'zh' | 'en'): string {
  if (!voices.length || hasAccentVoice(voices, accent)) return '';
  const label = accentLabel(accent, locale);
  const fallback = voices.some(v => normalizeLang(v.lang).startsWith('en'));
  if (locale === 'zh') return fallback ? `此设备没有安装${label}声音，将使用其它英语声音朗读。` : `此设备没有安装${label}声音，将尝试浏览器默认声音朗读，发音可能不准确。`;
  return fallback ? `No ${label} voice is installed on this device; another English voice will be used.` : `No ${label} voice is installed on this device; the browser default voice will be tried and may not sound right.`;
}

export function speechErrorMessage(locale: 'zh' | 'en'): string {
  return locale === 'zh' ? '朗读失败，请检查浏览器或系统的语音设置。' : 'Could not play the pronunciation. Check your browser or system speech settings.';
}
export function unsupportedMessage(locale: 'zh' | 'en'): string {
  return locale === 'zh' ? '此浏览器不支持语音朗读。' : 'Speech is unavailable in this browser.';
}
