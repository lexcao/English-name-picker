// 职场预览纯逻辑：工作邮箱、简历抬头、签名档。只用通用示例域名 example.com。
export const EXAMPLE_DOMAIN = 'example.com';

function slug(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ü/g, 'v').replace(/[^a-z]/g, '');
}

export type WorkplacePreview = {
  fullName: string;
  emails: string[];
  resume: string[];
  signature: string[];
};

export function workplacePreview(name: string, surnamePinyin?: string | null, locale: 'zh' | 'en' = 'zh'): WorkplacePreview {
  const given = name.trim();
  const surname = (surnamePinyin ?? '').trim().replace(/\s+/g, ' ');
  const first = slug(given);
  const last = slug(surname);
  const fullName = surname ? `${given} ${surname}` : given;
  const emails = last
    ? [`${first}.${last}@${EXAMPLE_DOMAIN}`, `${first[0] ?? ''}${last}@${EXAMPLE_DOMAIN}`, `${first}@${EXAMPLE_DOMAIN}`]
    : [`${first}@${EXAMPLE_DOMAIN}`];
  const primary = emails[0];
  const resume = [fullName, primary];
  const signature = [locale === 'zh' ? 'Best regards,' : 'Best regards,', fullName, primary];
  return { fullName, emails: [...new Set(emails)], resume, signature };
}
