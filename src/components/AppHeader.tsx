import { useEffect, useState } from 'react';
import {
  BookOpen,
  Code2,
  FileCheck2,
  HelpCircle,
  Home,
  Menu,
  Moon,
  Pin,
  Presentation,
  Sun,
  X,
} from 'lucide-react';
import type { ThemeMode } from '../types/curriculum';
import type { Route } from '../lib/router';

interface AppHeaderProps {
  route: Route;
  crumb?: string;
  theme: ThemeMode;
  presentationMode: boolean;
  onToggleTheme: () => void;
  onTogglePresentation: () => void;
}

export function AppHeader({
  route,
  crumb,
  theme,
  presentationMode,
  onToggleTheme,
  onTogglePresentation,
}: AppHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [route]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <>
      <header className="app-header">
        <div className="header-left">
          <a href="#/" className="brand-link" aria-label="FlaskPath home">
            <span className="brand-pin" aria-hidden="true">
              <Pin size={15} strokeWidth={2.5} />
            </span>
            <span>FlaskPath</span>
          </a>
          {crumb && (
            <span className="header-crumb" aria-label={`Current location: ${crumb}`}>
              / {crumb}
            </span>
          )}
        </div>

        <div className="header-right">
          <button
            type="button"
            className="btn btn-ghost btn-sm present-toggle"
            aria-pressed={presentationMode}
            onClick={onTogglePresentation}
            title="Larger text for classroom projectors"
          >
            <Presentation size={18} aria-hidden="true" />
            <span>{presentationMode ? 'Exit present' : 'Present'}</span>
          </button>

          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            {theme === 'dark' ? <Sun size={19} aria-hidden="true" /> : <Moon size={19} aria-hidden="true" />}
          </button>

          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={menuOpen}
          >
            <Menu size={20} aria-hidden="true" />
          </button>
        </div>
      </header>

      {menuOpen && (
        <div className="menu-backdrop" role="presentation" onClick={() => setMenuOpen(false)}>
          <nav
            className="menu-drawer"
            aria-label="Main navigation"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="menu-drawer-header">
              <strong>FlaskPath Menu</strong>
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <a
              href="#/"
              className="menu-nav-link"
              aria-current={route.name === 'home' ? 'page' : undefined}
            >
              <Home size={18} aria-hidden="true" />
              <span>Home path</span>
            </a>
            <a
              href="#/unit/u1"
              className="menu-nav-link"
              aria-current={route.name === 'unit' && route.id === 'u1' ? 'page' : undefined}
            >
              <BookOpen size={18} aria-hidden="true" />
              <span>Unit I: Web & Python basics</span>
            </a>
            <a
              href="#/unit/u2"
              className="menu-nav-link"
              aria-current={route.name === 'unit' && route.id === 'u2' ? 'page' : undefined}
            >
              <BookOpen size={18} aria-hidden="true" />
              <span>Unit II: Flask & front end</span>
            </a>
            <a
              href="#/unit/u3"
              className="menu-nav-link"
              aria-current={route.name === 'unit' && route.id === 'u3' ? 'page' : undefined}
            >
              <BookOpen size={18} aria-hidden="true" />
              <span>Unit III: Database & API</span>
            </a>
            <a
              href="#/unit/u4"
              className="menu-nav-link"
              aria-current={route.name === 'unit' && route.id === 'u4' ? 'page' : undefined}
            >
              <BookOpen size={18} aria-hidden="true" />
              <span>Unit IV: Security & deploy</span>
            </a>
            <a
              href="#/playground"
              className="menu-nav-link"
              aria-current={route.name === 'playground' ? 'page' : undefined}
            >
              <Code2 size={18} aria-hidden="true" />
              <span>Playground</span>
            </a>
            <a
              href="#/progress"
              className="menu-nav-link"
              aria-current={route.name === 'progress' ? 'page' : undefined}
            >
              <FileCheck2 size={18} aria-hidden="true" />
              <span>Progress & report</span>
            </a>
            <a
              href="#/help"
              className="menu-nav-link"
              aria-current={route.name === 'help' ? 'page' : undefined}
            >
              <HelpCircle size={18} aria-hidden="true" />
              <span>Help & glossary</span>
            </a>
          </nav>
        </div>
      )}
    </>
  );
}
