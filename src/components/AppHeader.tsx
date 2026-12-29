import { useEffect, useState } from 'react';
import { Menu, Moon, Presentation, Search, Sun, X } from 'lucide-react';
import { UNITS } from '../content/units';
import type { Route } from '../lib/router';
import type { ThemeMode } from '../types/curriculum';
import { BrandMark } from './BrandMark';
import { Dialog } from './Dialog';

interface AppHeaderProps {
  route: Route;
  crumb?: string;
  theme: ThemeMode;
  presentationMode: boolean;
  onToggleTheme: () => void;
  onTogglePresentation: () => void;
  onOpenFinder: () => void;
}

const MAIN_LINKS: Array<{ href: string; label: string; match: Route['name'][] }> = [
  { href: '#/', label: 'Board', match: ['home', 'unit', 'ticket'] },
  { href: '#/playground', label: 'Playground', match: ['playground'] },
  { href: '#/progress', label: 'Progress', match: ['progress'] },
  { href: '#/help', label: 'Help', match: ['help'] },
];

export function AppHeader({
  route,
  crumb,
  theme,
  presentationMode,
  onToggleTheme,
  onTogglePresentation,
  onOpenFinder,
}: AppHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [route]);

  const themeLabel = theme === 'dark' ? 'Use light mode' : 'Use dark mode';
  const inTicket = route.name === 'ticket';

  return (
    <header className="app-header">
      <a href="#/" className={`brand-link ${inTicket ? 'brand-link--ticket' : ''}`} aria-label="FlaskPath home">
        <BrandMark />
        <span className="brand-name">FlaskPath</span>
      </a>
      {inTicket && crumb && <span className="header-crumb">{crumb}</span>}

      <nav className="header-nav" aria-label="Main">
        {MAIN_LINKS.map((link) => (
          <a
            key={link.href}
            href={link.href}
            aria-current={link.match.includes(route.name) ? (route.name === 'unit' || inTicket ? 'true' : 'page') : undefined}
          >
            {link.label}
          </a>
        ))}
      </nav>

      <div className="header-tools">
        <button type="button" className="finder-open" onClick={onOpenFinder} aria-label="Find a ticket">
          <Search size={19} aria-hidden="true" />
          <span className="finder-open-text">Find a ticket</span>
          <kbd aria-hidden="true">Ctrl K</kbd>
        </button>
        <button
          type="button"
          className="btn btn-quiet only-desktop"
          aria-pressed={presentationMode}
          onClick={onTogglePresentation}
          title="Larger text for classroom projectors"
        >
          <Presentation size={19} aria-hidden="true" />
          <span>{presentationMode ? 'Exit projector view' : 'Projector view'}</span>
        </button>
        <button
          type="button"
          className="btn btn-quiet btn-icon"
          onClick={onToggleTheme}
          aria-label={themeLabel}
          title={themeLabel}
        >
          {theme === 'dark' ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
        </button>
        <button
          type="button"
          className="btn btn-quiet btn-icon only-mobile"
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
        >
          <Menu size={22} aria-hidden="true" />
        </button>
      </div>

      <Dialog open={menuOpen} onClose={() => setMenuOpen(false)} label="Menu" className="drawer drawer--menu">
        <div className="drawer-head">
          <h2>Menu</h2>
          <button type="button" className="btn btn-quiet btn-icon" onClick={() => setMenuOpen(false)} aria-label="Close menu">
            <X size={22} aria-hidden="true" />
          </button>
        </div>
        <nav className="menu-list" aria-label="All pages">
          <a href="#/" aria-current={route.name === 'home' ? 'page' : undefined}>
            Board
          </a>
          {UNITS.map((u) => (
            <a
              key={u.id}
              href={`#/unit/${u.id}`}
              className="menu-sub"
              aria-current={route.name === 'unit' && route.id === u.id ? 'page' : undefined}
            >
              {u.roman}
              <span>{u.shortTitle}</span>
            </a>
          ))}
          {MAIN_LINKS.slice(1).map((link) => (
            <a key={link.href} href={link.href} aria-current={link.match.includes(route.name) ? 'page' : undefined}>
              {link.label}
            </a>
          ))}
        </nav>
      </Dialog>
    </header>
  );
}
