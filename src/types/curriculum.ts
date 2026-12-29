export type UnitId = 'u1' | 'u2' | 'u3' | 'u4';

export type CodeLanguage = 'python' | 'html' | 'css' | 'javascript' | 'sql';

export type TicketMode = 'flask' | 'python' | 'html';

export interface PredictQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ExamNote {
  definition: string;
  likelyQuestion: string;
  modelAnswer: string;
}

export interface TicketCheckSpec {
  id: string;
  label: string;
  /** Short Python expression/block evaluated against `client` and/or `stdout` / `html` helpers. */
  testDescription?: string;
}

export interface FlowDiagramSpec {
  /** Include the Database step (used from Unit III onward). */
  includeDatabase?: boolean;
  /** Step names shown under each stop. Defaults to Browser, Route, Function, (Database), Template, Browser. */
  nodes?: string[];
  captions: string[];
}

export interface HtmlCheckRule {
  id: string;
  label: string;
  /** CSS selector that must exist at least `minCount` times (default 1). */
  selector?: string;
  minCount?: number;
  /** Case-insensitive substring expected in raw code. */
  contains?: string;
  /** All substrings must appear (case-insensitive). */
  containsAll?: string[];
  /** Regex pattern tested against raw code (case-insensitive, dotAll). */
  regex?: string;
  /** Actionable failure hint. */
  failDetail: string;
}

export interface TicketContent {
  id: string;
  unitId: UnitId;
  order: number;
  title: string;
  filename: string;
  language: CodeLanguage;
  mode: TicketMode;
  isBugClinic?: boolean;
  /** Default path loaded in the preview address bar after clicking Run. */
  defaultPath: string;
  request: string;
  learn: {
    summary: string[];
    exampleCode: string;
    exampleLabel?: string;
    flow?: FlowDiagramSpec;
  };
  predict: PredictQuestion;
  starterCode: string;
  solutionCode: string;
  /** Optional extra virtual files mounted in the Pyodide working folder (e.g., templates). */
  extraFiles?: Record<string, string>;
  /**
   * Python verification script executed after user code loads.
   * Must set `CHECK_RESULTS` to a list of dicts:
   * `[{"id": str, "label": str, "passed": bool, "detail": str}]`.
   */
  checkScript: string;
  /** Optional declarative checks used when mode === 'html' (runs instantly without downloading Pyodide). */
  htmlChecks?: HtmlCheckRule[];
  /** Metadata shown before the user runs code so check rows are never empty. */
  checkPreviews: TicketCheckSpec[];
  hints: [string, string, string];
  examNote: ExamNote;
}

export interface TicketStub {
  id: string;
  unitId: UnitId;
  order: number;
  title: string;
  isBugClinic?: boolean;
}

export interface UnitDefinition {
  id: UnitId;
  roman: string;
  title: string;
  shortTitle: string;
  hours: number;
  description: string;
  outcomes: string[];
  tickets: TicketStub[];
  compareLink?: {
    slug: 'django' | 'mysql';
    label: string;
  };
}

export interface CheckResult {
  id: string;
  label: string;
  passed: boolean;
  detail?: string;
}

export interface FriendlyError {
  line?: number;
  errorType: string;
  plainExplanation: string;
  originalMessage: string;
  traceback: string;
}

export interface RunResult {
  ok: boolean;
  timedOut?: boolean;
  stdout: string;
  stderr: string;
  statusCode: number;
  contentType: string;
  body: string;
  path: string;
  method: string;
  checks: CheckResult[];
  error?: FriendlyError;
}

export type ThemeMode = 'light' | 'dark';

export interface TicketProgress {
  code?: string;
  completed?: boolean;
  completedAt?: string;
  predictChoice?: number;
  predictChecked?: boolean;
  hintsUnlocked?: number;
  solutionViewed?: boolean;
}

export interface AppState {
  version: 1;
  theme: ThemeMode;
  presentationMode: boolean;
  lastTicketId: string;
  tickets: Record<string, TicketProgress>;
  studentName: string;
  rollNumber: string;
  /** The student's own playground code, kept between visits. */
  playgroundCode?: string;
  /** Best revision quiz score per unit. */
  quizBest: Partial<Record<UnitId, number>>;
}
