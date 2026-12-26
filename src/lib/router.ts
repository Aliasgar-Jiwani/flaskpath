import { useEffect, useState } from 'react';

export type Route =
  | { name: 'home' }
  | { name: 'unit'; id: string }
  | { name: 'ticket'; id: string }
  | { name: 'revise'; id: string }
  | { name: 'compare'; slug: string }
  | { name: 'playground' }
  | { name: 'progress' }
  | { name: 'help' };

export function parseHash(rawHash: string): Route {
  const cleaned = rawHash.replace(/^#/, '').split('?')[0] || '/';
  const parts = cleaned.split('/').filter(Boolean);

  if (parts.length === 0) return { name: 'home' };
  const [section, param] = parts;

  switch (section) {
    case 'unit':
      return param ? { name: 'unit', id: param } : { name: 'home' };
    case 'ticket':
      return param ? { name: 'ticket', id: param } : { name: 'home' };
    case 'revise':
      return param ? { name: 'revise', id: param } : { name: 'home' };
    case 'compare':
      return param ? { name: 'compare', slug: param } : { name: 'help' };
    case 'playground':
      return { name: 'playground' };
    case 'progress':
      return { name: 'progress' };
    case 'help':
      return { name: 'help' };
    default:
      return { name: 'home' };
  }
}

export function navigate(hashPath: string): void {
  const normalized = hashPath.startsWith('#') ? hashPath : `#${hashPath}`;
  if (window.location.hash !== normalized) {
    window.location.hash = normalized;
  } else {
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  }
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));

  useEffect(() => {
    const onChange = () => {
      setRoute(parseHash(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  return route;
}
