import { useEffect, useState } from 'react';
import { AppHeader } from './components/AppHeader';
import { getUnitById } from './content/units';
import { getTicketContent } from './content';
import { useRoute } from './lib/router';
import { loadAppState, saveAppState, updateTicketProgress } from './lib/storage';
import { HomePage } from './pages/HomePage';
import { UnitPage } from './pages/UnitPage';
import { TicketWorkspace } from './pages/TicketWorkspace';
import { ComparePage, HelpPage, PlaygroundPage, ProgressPage, RevisePage } from './pages/AuxiliaryPages';
import type { AppState, TicketProgress } from './types/curriculum';

export function App() {
  const route = useRoute();
  const [state, setState] = useState<AppState>(() => loadAppState());

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
    const meta = document.getElementById('theme-color-meta');
    if (meta) meta.setAttribute('content', state.theme === 'dark' ? '#14171A' : '#F6F3EC');
  }, [state.theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-present', state.presentationMode ? 'true' : 'false');
  }, [state.presentationMode]);

  const handleUpdateTicket = (ticketId: string, patch: Partial<TicketProgress>) => {
    setState((prev) => updateTicketProgress(prev, ticketId, patch));
  };

  const handleSetLastTicket = (ticketId: string) => {
    setState((prev) => (prev.lastTicketId === ticketId ? prev : { ...prev, lastTicketId: ticketId }));
  };

  const crumb = (() => {
    if (route.name === 'unit') {
      const u = getUnitById(route.id);
      return u ? u.roman : 'Unit';
    }
    if (route.name === 'ticket') {
      const t = getTicketContent(route.id);
      return t ? `${t.id} ${t.title}` : route.id;
    }
    if (route.name === 'playground') return 'Playground';
    if (route.name === 'progress') return 'Progress';
    if (route.name === 'help') return 'Help';
    if (route.name === 'revise') return `Revise ${route.id.toUpperCase()}`;
    if (route.name === 'compare') return route.slug === 'django' ? 'Django vs Flask' : 'MySQL vs SQLite';
    return undefined;
  })();

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <AppHeader
        route={route}
        crumb={crumb}
        theme={state.theme}
        presentationMode={state.presentationMode}
        onToggleTheme={() =>
          setState((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }))
        }
        onTogglePresentation={() =>
          setState((prev) => ({ ...prev, presentationMode: !prev.presentationMode }))
        }
      />

      {route.name === 'home' && <HomePage state={state} />}
      {route.name === 'unit' && <UnitPage unitId={route.id} state={state} />}
      {route.name === 'ticket' && (
        <TicketWorkspace
          ticketId={route.id}
          state={state}
          onUpdateTicket={handleUpdateTicket}
          onSetLastTicket={handleSetLastTicket}
        />
      )}
      {route.name === 'playground' && <PlaygroundPage state={state} />}
      {route.name === 'progress' && (
        <ProgressPage
          state={state}
          onUpdateProfile={(studentName, rollNumber) =>
            setState((prev) => ({ ...prev, studentName, rollNumber }))
          }
          onImportState={(next) => setState(next)}
        />
      )}
      {route.name === 'revise' && <RevisePage unitId={route.id} />}
      {route.name === 'compare' && <ComparePage slug={route.slug} />}
      {route.name === 'help' && <HelpPage />}
    </>
  );
}
