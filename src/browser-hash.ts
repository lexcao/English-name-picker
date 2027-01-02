export function parseBrowserHash(hash: string) {
  const [path, query = ''] = hash.replace(/^#\/?/, '').split('?');
  const params = new URLSearchParams(path === 'browser' ? query : '');
  return { isBrowser: path === 'browser', unisex: params.get('gender') === 'unisex', easy: params.get('easy') === '1', sibling: params.get('mode') === 'sibling' };
}
