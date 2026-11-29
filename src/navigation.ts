export type PageId = 'home' | 'works' | 'process' | 'faq' | 'contact' | 'admin';

export const PAGE_HASHES: Record<PageId, string> = {
  home: '#/',
  works: '#/works',
  process: '#/process',
  faq: '#/faq',
  contact: '#/contact',
  admin: '#/admin',
};

export function parsePageFromHash(hash: string): PageId {
  const normalized = hash.replace(/^#\/?/, '').trim().toLowerCase();
  switch (normalized) {
    case 'works':
    case 'portfolio':
      return 'works';
    case 'process':
    case 'order':
    case 'quote':
      return 'process';
    case 'faq':
      return 'faq';
    case 'contact':
      return 'contact';
    case 'admin':
      return 'admin';
    default:
      return 'home';
  }
}
