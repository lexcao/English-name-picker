import { parseSurname } from './surname';
import { lookupNicknames } from './nicknames';
import { workplacePreview } from './workplace';

const esc = (s: string) => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');

/** 已填且解析成功的姓氏拼音；否则 null。字典未加载时汉字姓可能解析失败，此时按无姓氏处理。 */
export function resolvedSurnamePinyin(input: string, ready: boolean): string | null {
  if (!input.trim()) return null;
  if (!ready && /[\u3400-\u9fff]/u.test(input)) {
    const r = parseSurname(input);
    return r.ok ? r.value.pinyin : null;
  }
  const r = parseSurname(input);
  return r.ok ? r.value.pinyin : null;
}

export function nicknameWorkplaceHtml(name: string, surnameInput: string, ready: boolean, locale: 'zh' | 'en'): string {
  const zh = locale === 'zh';
  const surname = resolvedSurnamePinyin(surnameInput, ready);
  const nicks = lookupNicknames(name);
  const w = workplacePreview(name, surname, locale);
  const nickText = nicks ? nicks.join(zh ? '、' : ', ') : (zh ? '没有常见昵称' : 'No common nickname');
  return `<div class="name-extras">
    <p class="nickname-line"><span class="extras-label">${zh ? '常见昵称' : 'Nicknames'}</span><span class="nickname-value${nicks ? '' : ' is-empty'}">${esc(nickText)}</span></p>
    <details class="workplace-preview" open>
      <summary>${zh ? '职场预览' : 'Workplace preview'}<small>${esc(w.fullName)}</small></summary>
      <dl>
        <div><dt>${zh ? '工作邮箱' : 'Work email'}</dt><dd>${w.emails.map(e => `<code>${esc(e)}</code>`).join('')}</dd></div>
        <div><dt>${zh ? '简历抬头' : 'Resume header'}</dt><dd class="resume-head"><strong>${esc(w.resume[0])}</strong><span>${esc(w.resume[1])}</span></dd></div>
        <div><dt>${zh ? '职场签名档' : 'Email signature'}</dt><dd class="signature">${w.signature.map(l => `<span>${esc(l)}</span>`).join('')}</dd></div>
      </dl>
      <small class="extras-note">${zh ? '邮箱使用示例域名 example.com，仅作格式预览。' : 'Emails use the example domain example.com, for format preview only.'}${surname ? '' : (zh ? '填写中文姓氏后会显示带姓氏的版本。' : ' Add a Chinese surname to see versions with it.')}</small>
    </details>
  </div>`;
}
