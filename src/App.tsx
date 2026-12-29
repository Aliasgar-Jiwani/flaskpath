import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { AppHeader } from './components/AppHeader';
import { LoadBoundary } from './components/LoadBoundary';
import { TicketFinder } from './components/TicketFinder';
import { ALL_TICKET_STUBS, getUnitById } from './content/units';
import { useRoute, type Route } from './lib/router';
import { loadAppState, saveAppState, updateTicketProgress } from './lib/storage';
import { ComparePage, HelpPage, ProgressPage } from './pages/AuxiliaryPages';
import { HomePage } from './pages/HomePage';
import { RevisePage } from './pages/RevisePage';
import { UnitPage } from './pages/UnitPage';
import type { AppState, TicketProgress } from './types/curriculum';

// These two pages carry the code editor, so the board opens without waiting for it.
const TicketWorkspace = lazy(() => import('./pages/TicketWorkspace').then((m) => ({ default: m.TicketWorkspace })));
const PlaygroundPage = lazy(() => import('./pages/PlaygroundPage').then((m) => ({ default: m.PlaygroundPage })));

function pageTitle(route: Route): string {
  switch (route.name) {
    case 'unit':
      return getUnitById(route.id)?.roman ?? 'Unit';
    case 'ticket':
      return ALL_TICKET_STUBS.find((t) => t.id === route.id)?.title ?? 'Ticket';
    case 'revise':
      return `Revise ${getUnitById(route.id)?.roman ?? ''}`.trim();
    case 'compare':
      return route.slug === 'mysql' ? 'MySQL vs SQLite' : 'Django vs Flask';
    case 'playground':
      return 'Playground';
    case 'progress':
      return 'Progress';
    case 'help':
      return 'Help';
    default:
      return '';
  }
}

export function App() {
  const route = useRoute();
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [finderOpen, setFinderOpen] = useState(false);
  const firstRender = useRef(true);

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
    const meta = document.getElementById('theme-color-meta');
    if (meta) meta.setAttribute('content', state.theme === 'dark' ? '#1b2724' : '#ffffff');
  }, [state.theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-present', state.presentationMode ? 'true' : 'false');
  }, [state.presentationMode]);

  useEffect(() => {
    const title = pageTitle(route);
    document.title = title ? `${title} | FlaskPath` : 'FlaskPath';
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    // Tell screen readers a new page opened, and start keyboard use from its top.
    document.getElementById('main-content')?.focus({ preventScroll: true });
  }, [route]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (!document.querySelector('dialog[open]')) setFinderOpen(true);
      }
    };
    // Capture phase, so it also works while the code editor has focus.
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);

  const updateTicket = (ticketId: string, patch: Partial<TicketProgress>) => {
    setState((prev) => updateTicketProgress(prev, ticketId, patch));
  };

  const crumb = (() => {
    if (route.name !== 'ticket') return undefined;
    const ticket = ALL_TICKET_STUBS.find((t) => t.id === route.id);
    return ticket ? `${getUnitById(ticket.unitId)?.roman}, ticket ${ticket.order}` : undefined;
  })();

  return (
    <>
      <a
        href="#main-content"
        className="skip-link"
        onClick={(e) => {
          // The address after # is the current page, so move focus without changing it.
          e.preventDefault();
          document.getElementById('main-content')?.focus();
        }}
      >
        Skip to content
      </a>

      <AppHeader
        route={route}
        crumb={crumb}
        theme={state.theme}
        presentationMode={state.presentationMode}
        onToggleTheme={() => setState((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }))}
        onTogglePresentation={() => setState((prev) => ({ ...prev, presentationMode: !prev.presentationMode }))}
        onOpenFinder={() => setFinderOpen(true)}
      />

      <LoadBoundary key={route.name}>
        <Suspense
          fallback={
            <main id="main-content" className="page page-loading" tabIndex={-1} role="status">
              Opening the editor
            </main>
          }
        >
          {route.name === 'home' && <HomePage state={state} />}
          {route.name === 'unit' && <UnitPage unitId={route.id} state={state} />}
          {route.name === 'ticket' && (
            <TicketWorkspace
              key={route.id}
              ticketId={route.id}
              state={state}
              onUpdateTicket={updateTicket}
              onSetLastTicket={(id) => setState((prev) => ({ ...prev, lastTicketId: id }))}
            />
          )}
          {route.name === 'playground' && (
            <PlaygroundPage
              state={state}
              onSaveCode={(playgroundCode) => setState((prev) => ({ ...prev, playgroundCode }))}
            />
          )}
          {route.name === 'progress' && (
            <ProgressPage
              state={state}
              onUpdateProfile={(studentName, rollNumber) => setState((prev) => ({ ...prev, studentName, rollNumber }))}
              onImportState={setState}
            />
          )}
          {route.name === 'revise' && (
            <RevisePage
              key={route.id}
              unitId={route.id}
              state={state}
              onQuizDone={(unitId, score) =>
                setState((prev) => ({
                  ...prev,
                  quizBest: { ...prev.quizBest, [unitId]: Math.max(score, prev.quizBest[unitId] ?? 0) },
                }))
              }
            />
          )}
          {route.name === 'compare' && <ComparePage slug={route.slug} />}
          {route.name === 'help' && <HelpPage />}
        </Suspense>
      </LoadBoundary>

      <TicketFinder open={finderOpen} state={state} onClose={() => setFinderOpen(false)} />
    </>
  );
}
