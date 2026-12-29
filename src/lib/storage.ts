import type { AppState, ThemeMode, TicketProgress } from '../types/curriculum';

const STORAGE_KEY = 'flaskpath:v1';

export const DEFAULT_TICKET_ID = 'u1-1';

function detectInitialTheme(): ThemeMode {
  try {
    if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // ignore media query errors
  }
  return 'light';
}

export function createDefaultState(): AppState {
  return {
    version: 1,
    theme: detectInitialTheme(),
    presentationMode: false,
    lastTicketId: DEFAULT_TICKET_ID,
    tickets: {},
    studentName: '',
    rollNumber: '',
    quizBest: {},
  };
}

export function loadAppState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || typeof parsed !== 'object') return createDefaultState();

    return {
      version: 1,
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      presentationMode: Boolean(parsed.presentationMode),
      lastTicketId: typeof parsed.lastTicketId === 'string' ? parsed.lastTicketId : DEFAULT_TICKET_ID,
      tickets: parsed.tickets && typeof parsed.tickets === 'object' ? parsed.tickets : {},
      studentName: typeof parsed.studentName === 'string' ? parsed.studentName : '',
      rollNumber: typeof parsed.rollNumber === 'string' ? parsed.rollNumber : '',
      playgroundCode: typeof parsed.playgroundCode === 'string' ? parsed.playgroundCode : undefined,
      quizBest: parsed.quizBest && typeof parsed.quizBest === 'object' ? parsed.quizBest : {},
    };
  } catch {
    return createDefaultState();
  }
}

export function saveAppState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors gracefully
  }
}

export function updateTicketProgress(
  state: AppState,
  ticketId: string,
  patch: Partial<TicketProgress>,
): AppState {
  const existing = state.tickets[ticketId] ?? {};
  return {
    ...state,
    tickets: {
      ...state.tickets,
      [ticketId]: {
        ...existing,
        ...patch,
      },
    },
  };
}

export function exportProgressJson(state: AppState): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      app: 'FlaskPath',
      ...state,
    },
    null,
    2,
  );
}

export function parseImportedProgress(raw: string): AppState | null {
  try {
    const data = JSON.parse(raw) as Partial<AppState>;
    if (!data || typeof data !== 'object' || typeof data.tickets !== 'object' || data.tickets === null) {
      return null;
    }
    return {
      version: 1,
      theme: data.theme === 'dark' ? 'dark' : 'light',
      presentationMode: Boolean(data.presentationMode),
      lastTicketId: typeof data.lastTicketId === 'string' ? data.lastTicketId : DEFAULT_TICKET_ID,
      tickets: data.tickets ?? {},
      studentName: typeof data.studentName === 'string' ? data.studentName : '',
      rollNumber: typeof data.rollNumber === 'string' ? data.rollNumber : '',
      playgroundCode: typeof data.playgroundCode === 'string' ? data.playgroundCode : undefined,
      quizBest: data.quizBest && typeof data.quizBest === 'object' ? data.quizBest : {},
    };
  } catch {
    return null;
  }
}
