import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Circle,
  Code2,
  Eye,
  Keyboard,
  Lightbulb,
  Loader2,
  Maximize2,
  MessageSquare,
  Minimize2,
  Play,
  RefreshCw,
  RotateCcw,
  Square,
  WrapText,
  XCircle,
} from 'lucide-react';
import { ALL_TICKET_STUBS, getUnitById } from '../content/units';
import { getTicketContent, isTicketImplemented } from '../content';
import { pythonRunner, type RuntimeStatus } from '../lib/pythonRunner';
import { runHtmlTicket } from '../lib/htmlRunner';
import { CodeEditor } from '../components/CodeEditor';
import { HelpDrawer } from '../components/HelpDrawer';
import { PreviewFrame } from '../components/PreviewFrame';
import { RequestFlowDiagram } from '../components/RequestFlowDiagram';
import { RichText } from '../components/RichText';
import type { AppState, CheckResult, RunResult, TicketProgress } from '../types/curriculum';

type MobileTab = 'learn' | 'code' | 'result';

interface TicketWorkspaceProps {
  ticketId: string;
  state: AppState;
  onUpdateTicket: (ticketId: string, patch: Partial<TicketProgress>) => void;
  onSetLastTicket: (ticketId: string) => void;
}

export function TicketWorkspace({
  ticketId,
  state,
  onUpdateTicket,
  onSetLastTicket,
}: TicketWorkspaceProps) {
  const ticket = getTicketContent(ticketId);
  const stub = ALL_TICKET_STUBS.find((t) => t.id === ticketId);
  const unit = stub ? getUnitById(stub.unitId) : undefined;

  const [mobileTab, setMobileTab] = useState<MobileTab>('learn');
  const [helpOpen, setHelpOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [codeFullscreen, setCodeFullscreen] = useState(false);
  const [showDesktopKeys, setShowDesktopKeys] = useState(false);
  const [lineWrap, setLineWrap] = useState(true);
  const [kbOpen, setKbOpen] = useState(false);
  const [runtime, setRuntime] = useState<RuntimeStatus>({
    stage: 'idle',
    message: 'Python loads on Run',
  });
  const [isRunning, setIsRunning] = useState(false);
  const [runResult, setRunResult] = useState<RunResult | null>(null);
  const [addressInput, setAddressInput] = useState('/');
  const [lastMethod, setLastMethod] = useState('GET');
  const [consoleOpen, setConsoleOpen] = useState(false);

  // Resizable desktop panel ratios (percentages summing to 100) — roomy code panel
  const [panelWidths, setPanelWidths] = useState<[number, number, number]>([28, 42, 30]);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const draggingDivider = useRef<0 | 1 | null>(null);
  const activeClientTicketRef = useRef<string | null>(null);

  const progress = state.tickets[ticketId] ?? {};
  const code = ticket ? (progress.code ?? ticket.starterCode) : '';

  useEffect(() => {
    const unsub = pythonRunner.subscribe(setRuntime);
    return unsub;
  }, []);

  useEffect(() => {
    if (ticket) {
      onSetLastTicket(ticket.id);
      setAddressInput(ticket.defaultPath);
      setRunResult(null);
      activeClientTicketRef.current = null;
      setConfirmReset(false);
      setHelpOpen(false);
      setCodeFullscreen(false);
      setMobileTab('learn');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ticketId]);

  // Allow Escape to exit full-screen coding mode (when Hints drawer isn't open)
  useEffect(() => {
    if (!codeFullscreen) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !helpOpen) {
        setCodeFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [codeFullscreen, helpOpen]);

  // Lock page scroll while inside TicketWorkspace & track mobile virtual keyboard height
  useEffect(() => {
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const vv = window.visualViewport;
    const shell = document.querySelector<HTMLElement>('.workspace-shell');
    const syncViewport = () => {
      if (!vv) return;
      const isMobile = window.innerWidth < 1024;
      const keyboardLikelyOpen = isMobile && window.innerHeight - vv.height > 120;
      setKbOpen(keyboardLikelyOpen);
      if (shell && isMobile) {
        const bottomInset = Math.max(0, window.innerHeight - (vv.height + vv.offsetTop));
        shell.style.bottom = `${bottomInset}px`;
        document.documentElement.style.setProperty('--kb-inset', `${bottomInset}px`);
      } else {
        if (shell) shell.style.bottom = '';
        document.documentElement.style.setProperty('--kb-inset', '0px');
      }
    };
    syncViewport();
    vv?.addEventListener('resize', syncViewport);
    vv?.addEventListener('scroll', syncViewport);
    window.addEventListener('resize', syncViewport);

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      if (shell) shell.style.bottom = '';
      document.documentElement.style.setProperty('--kb-inset', '0px');
      vv?.removeEventListener('resize', syncViewport);
      vv?.removeEventListener('scroll', syncViewport);
      window.removeEventListener('resize', syncViewport);
    };
  }, []);

  // Desktop pointer dragging for resizable side-by-side panels
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (draggingDivider.current === null || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      setPanelWidths((prev) => {
        if (draggingDivider.current === 0) {
          const nextFirst = Math.max(20, Math.min(pct, 100 - prev[2] - 22));
          return [nextFirst, 100 - nextFirst - prev[2], prev[2]];
        }
        const nextThird = Math.max(20, Math.min(100 - pct, 100 - prev[0] - 22));
        return [prev[0], 100 - prev[0] - nextThird, nextThird];
      });
    };
    const onUp = () => {
      draggingDivider.current = null;
      document.body.style.cursor = '';
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  const handleDividerKey = (index: 0 | 1, e: React.KeyboardEvent) => {
    const delta = e.key === 'ArrowLeft' ? -2 : e.key === 'ArrowRight' ? 2 : 0;
    if (!delta) return;
    e.preventDefault();
    setPanelWidths(([a, _b, c]) => {
      if (index === 0) {
        const nextA = Math.max(20, Math.min(a + delta, 100 - c - 22));
        return [nextA, 100 - nextA - c, c];
      }
      const nextC = Math.max(20, Math.min(c - delta, 100 - a - 22));
      return [a, 100 - a - nextC, nextC];
    });
  };

  const handleRun = useCallback(async (pathOverride?: string) => {
    if (!ticket || isRunning) return;
    setIsRunning(true);
    setCodeFullscreen(false);
    setMobileTab('result');
    setLastMethod('GET');
    const rawPath = (pathOverride ?? addressInput).trim();
    const targetPath = rawPath ? (rawPath.startsWith('/') ? rawPath : `/${rawPath}`) : ticket.defaultPath;

    if (ticket.mode === 'html') {
      const htmlResult = runHtmlTicket(code, ticket.htmlChecks ?? [], targetPath);
      activeClientTicketRef.current = null;
      setRunResult(htmlResult);
      setAddressInput(targetPath);
      if (htmlResult.checks.length > 0 && htmlResult.checks.every((c) => c.passed)) {
        onUpdateTicket(ticket.id, {
          completed: true,
          completedAt: progress.completedAt ?? new Date().toISOString(),
        });
      }
      setIsRunning(false);
      return;
    }

    const result = await pythonRunner.run({
      code,
      mode: ticket.mode,
      path: targetPath,
      extraFiles: ticket.extraFiles,
      checkScript: ticket.checkScript,
    });

    activeClientTicketRef.current = ticket.mode === 'flask' && result.ok ? ticket.id : null;
    setRunResult(result);
    setAddressInput(result.path || targetPath);
    if (result.error || result.stderr) {
      setConsoleOpen(true);
    }
    if (result.checks.length > 0 && result.checks.every((c) => c.passed) && result.ok) {
      onUpdateTicket(ticket.id, {
        completed: true,
        completedAt: progress.completedAt ?? new Date().toISOString(),
      });
    }
    setIsRunning(false);
  }, [ticket, isRunning, addressInput, code, onUpdateTicket, progress.completedAt]);

  const handlePreviewRequest = useCallback(
    async (path: string, method = 'GET', form?: Record<string, string>) => {
      if (!ticket || isRunning) return;
      if (ticket.mode !== 'flask' || activeClientTicketRef.current !== ticket.id) {
        await handleRun(path);
        return;
      }
      setIsRunning(true);
      setLastMethod(method);
      let res = await pythonRunner.sendRequest({ path, method, form });
      // Recover automatically if the worker was restarted or lost its test client
      if (
        !res.ok &&
        res.error?.originalMessage?.includes('Run your code first before sending preview requests')
      ) {
        res = await pythonRunner.run({
          code,
          mode: ticket.mode,
          path,
          method,
          extraFiles: ticket.extraFiles,
          checkScript: ticket.checkScript,
        });
        activeClientTicketRef.current = res.ok ? ticket.id : null;
      }
      // Preserve last check results when browsing between preview links
      setRunResult((prev) => ({
        ...res,
        checks: res.checks.length > 0 ? res.checks : (prev?.checks ?? []),
      }));
      setAddressInput(path);
      if (res.error) setConsoleOpen(true);
      setIsRunning(false);
    },
    [ticket, isRunning, code, handleRun],
  );

  // Honest screen for tickets scheduled in Step 3
  if (!ticket) {
    return (
      <main id="main-content" className="page-container">
        <a href={unit ? `#/unit/${unit.id}` : '#/'} className="back-link">
          <ArrowLeft size={16} aria-hidden="true" /> {unit ? `${unit.roman}: ${unit.title}` : 'Home'}
        </a>
        <div className="notice-card notice-card--pinned">
          <span className="badge badge--warn">Scheduled in Step 3</span>
          <h1 style={{ marginTop: '8px' }}>{stub ? `${stub.id}: ${stub.title}` : 'Ticket not found'}</h1>
          <p className="muted" style={{ marginTop: '10px', maxWidth: '60ch' }}>
            This ticket is listed in the curriculum plan and will be built next with real starter code, hints, solution, and automated behavioural checks (no placeholder lessons).
          </p>
          <div className="unit-actions-row">
            <a href="#/ticket/u2-1" className="btn btn-primary">
              <Play size={16} aria-hidden="true" />
              <span>Open live ticket: u2-1 First route</span>
            </a>
            <a href="#/playground" className="btn">
              <Code2 size={16} aria-hidden="true" />
              <span>Open Playground</span>
            </a>
          </div>
        </div>
      </main>
    );
  }

  const nextStub = (() => {
    const idx = ALL_TICKET_STUBS.findIndex((t) => t.id === ticket.id);
    return idx >= 0 && idx < ALL_TICKET_STUBS.length - 1 ? ALL_TICKET_STUBS[idx + 1] : undefined;
  })();

  const checksToShow: CheckResult[] = runResult?.checks.length
    ? runResult.checks
    : ticket.checkPreviews.map((c) => ({ id: c.id, label: c.label, passed: false }));

  const passedCount = runResult?.checks.length
    ? runResult.checks.filter((c) => c.passed).length
    : 0;
  const allChecksPassed = Boolean(
    runResult && runResult.ok && runResult.checks.length > 0 && runResult.checks.every((c) => c.passed),
  );

  const busyLoading =
    runtime.stage === 'loading-python' || runtime.stage === 'loading-flask' || isRunning;

  return (
    <div className="workspace-shell">
      <div className="workspace-panels" ref={containerRef}>
        {/* ================= PANEL 1: LEARN ================= */}
        <section
          className={`workspace-pane ${mobileTab === 'learn' ? 'is-active' : ''}`}
          style={{ '--pane-w': `${panelWidths[0]}%` } as React.CSSProperties}
          aria-label="Lesson panel"
        >
          <div className="pane-scroll">
            <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
              <a href={`#/unit/${ticket.unitId}`} className="back-link" style={{ marginBottom: 0 }}>
                <ArrowLeft size={16} aria-hidden="true" />
                <span>{unit?.roman ?? ticket.unitId}</span>
              </a>
              <span className="badge">
                {ticket.id}
                {progress.completed ? ' · ✓ Done' : ''}
              </span>
            </div>

            <div>
              <h1 style={{ fontSize: 'var(--text-xl)' }}>{ticket.title}</h1>
            </div>

            {/* 1. Request */}
            <div className="ticket-section ticket-section--request">
              <span className="section-label">
                <MessageSquare size={14} aria-hidden="true" /> Client request
              </span>
              <p>
                <RichText text={ticket.request} />
              </p>
            </div>

            {/* 2. Learn */}
            <div className="ticket-section">
              <span className="section-label">
                <BookOpen size={14} aria-hidden="true" /> Learn
              </span>
              {ticket.learn.summary.map((para, i) => (
                <p key={i}>
                  <RichText text={para} />
                </p>
              ))}
              {ticket.learn.flow && <RequestFlowDiagram spec={ticket.learn.flow} />}
              {ticket.learn.exampleLabel && (
                <span className="muted" style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>
                  {ticket.learn.exampleLabel}
                </span>
              )}
              <pre className="code-sample">{ticket.learn.exampleCode}</pre>
            </div>

            {/* 3. Predict */}
            <div className="ticket-section">
              <span className="section-label">Predict before coding</span>
              <p style={{ fontWeight: 500 }}>
                <RichText text={ticket.predict.question} />
              </p>

              <div className="predict-options" role="radiogroup" aria-label="Prediction choices">
                {ticket.predict.options.map((opt, idx) => {
                  const selected = progress.predictChoice === idx;
                  const checked = Boolean(progress.predictChecked);
                  const isCorrect = idx === ticket.predict.correctIndex;
                  const cls = [
                    'predict-option',
                    selected ? 'is-selected' : '',
                    checked && isCorrect ? 'is-correct' : '',
                    checked && selected && !isCorrect ? 'is-wrong' : '',
                  ]
                    .filter(Boolean)
                    .join(' ');

                  return (
                    <button
                      key={opt}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      className={cls}
                      onClick={() =>
                        onUpdateTicket(ticket.id, {
                          predictChoice: idx,
                          predictChecked: false,
                        })
                      }
                    >
                      <span
                        style={{
                          width: '18px',
                          height: '18px',
                          borderRadius: '50%',
                          border: `2px solid ${selected ? 'var(--accent)' : 'var(--border-ui)'}`,
                          background: selected ? 'var(--accent)' : 'transparent',
                          flexShrink: 0,
                        }}
                        aria-hidden="true"
                      />
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                className="btn"
                disabled={progress.predictChoice === undefined}
                onClick={() => onUpdateTicket(ticket.id, { predictChecked: true })}
              >
                Check prediction
              </button>

              {progress.predictChecked && (
                <div
                  className={`feedback-box ${
                    progress.predictChoice === ticket.predict.correctIndex
                      ? 'feedback-box--ok'
                      : 'feedback-box--err'
                  }`}
                >
                  {progress.predictChoice === ticket.predict.correctIndex ? (
                    <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                  ) : (
                    <XCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                  )}
                  <div>
                    <RichText text={ticket.predict.explanation} />
                  </div>
                </div>
              )}
            </div>

            {/* 7. Exam note */}
            <details className="ticket-section exam-details">
              <summary>
                <span className="section-label" style={{ color: 'var(--text)' }}>
                  Exam note (definition + question)
                </span>
                <ChevronDown size={18} aria-hidden="true" />
              </summary>
              <div className="exam-body">
                <p>
                  <strong>Definition:</strong> <RichText text={ticket.examNote.definition} />
                </p>
                <p>
                  <strong>Likely question:</strong> {ticket.examNote.likelyQuestion}
                </p>
                <p className="muted">
                  <strong>Answer guide:</strong> <RichText text={ticket.examNote.modelAnswer} />
                </p>
              </div>
            </details>

            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setMobileTab('code')}
            >
              <Code2 size={18} aria-hidden="true" />
              <span>Go to Code</span>
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
        </section>

        {/* Desktop Divider 1 */}
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize lesson and code panels"
          tabIndex={0}
          className="pane-resizer"
          onPointerDown={() => {
            draggingDivider.current = 0;
            document.body.style.cursor = 'col-resize';
          }}
          onKeyDown={(e) => handleDividerKey(0, e)}
        />

        {/* ================= PANEL 2: CODE ================= */}
        <section
          className={`workspace-pane workspace-pane--code ${mobileTab === 'code' ? 'is-active' : ''} ${codeFullscreen ? 'is-fullscreen' : ''}`}
          style={{ '--pane-w': `${panelWidths[1]}%` } as React.CSSProperties}
          aria-label="Code editor panel"
        >
          <div className="editor-toolbar">
            <span className="editor-file-label">
              <Code2 size={15} style={{ color: 'var(--accent)', flexShrink: 0 }} aria-hidden="true" />
              <span>{ticket.filename}</span>
              {codeFullscreen && (
                <span className="muted editor-fs-crumb">· {ticket.id} {ticket.title}</span>
              )}
            </span>
            <div className="editor-toolbar-actions">
              <button
                type="button"
                className={`btn btn-ghost btn-icon editor-tool-desktop`}
                aria-pressed={lineWrap}
                onClick={() => setLineWrap((v) => !v)}
                aria-label={lineWrap ? 'Disable line wrap' : 'Enable line wrap'}
                title={lineWrap ? 'Line wrap: ON' : 'Line wrap: OFF'}
              >
                <WrapText size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                className={`btn btn-ghost btn-icon editor-tool-desktop`}
                aria-pressed={showDesktopKeys}
                onClick={() => setShowDesktopKeys((v) => !v)}
                aria-label={showDesktopKeys ? 'Hide symbol key bar' : 'Show symbol key bar'}
                title="Toggle symbol keys"
              >
                <Keyboard size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="btn btn-sm editor-compact-btn"
                onClick={() => setHelpOpen(true)}
                aria-label="Open hints and solution"
                title="Hints & solution"
              >
                <Lightbulb size={15} aria-hidden="true" />
                <span className="editor-btn-label">Hints {progress.hintsUnlocked ?? 0}/3</span>
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                onClick={() => setConfirmReset((v) => !v)}
                aria-label="Reset code to starter"
                title="Reset code"
              >
                <RotateCcw size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                className={`btn btn-sm ${codeFullscreen ? 'btn-primary' : 'editor-compact-btn'}`}
                onClick={() => setCodeFullscreen((v) => !v)}
                aria-label={codeFullscreen ? 'Exit full screen editor' : 'Expand editor full screen'}
                title={codeFullscreen ? 'Exit full screen (Esc)' : 'Full screen coding'}
              >
                {codeFullscreen ? (
                  <Minimize2 size={16} aria-hidden="true" />
                ) : (
                  <Maximize2 size={16} aria-hidden="true" />
                )}
                <span className="editor-btn-label">{codeFullscreen ? 'Exit' : 'Full'}</span>
              </button>
            </div>
          </div>

          {confirmReset && (
            <div className="reset-confirm-bar" role="alert">
              <span>Reset {ticket.filename} back to starter code?</span>
              <div className="row-wrap" style={{ gap: '6px' }}>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => {
                    onUpdateTicket(ticket.id, { code: ticket.starterCode });
                    setConfirmReset(false);
                    setRunResult(null);
                  }}
                >
                  Yes, reset
                </button>
                <button type="button" className="btn btn-sm" onClick={() => setConfirmReset(false)}>
                  Cancel
                </button>
              </div>
            </div>
          )}

          <div className="editor-body">
            <CodeEditor
              value={code}
              language={ticket.language}
              theme={state.theme}
              onChange={(next) => onUpdateTicket(ticket.id, { code: next })}
              onRunShortcut={handleRun}
              showExtraKeys={showDesktopKeys}
              lineWrap={lineWrap}
            />
          </div>

          <div className={`editor-bottom-dock ${kbOpen || codeFullscreen ? 'is-kb-open' : ''}`}>
            <div className="run-bar">
              <span className="runtime-status" aria-live="polite">
                {ticket.mode === 'html' ? (
                  <>
                    <CheckCircle2 size={15} style={{ color: 'var(--ok)' }} aria-hidden="true" />
                    <span>Instant HTML preview</span>
                  </>
                ) : (
                  <>
                    {busyLoading ? (
                      <Loader2 size={15} className="spin" style={{ color: 'var(--accent)' }} aria-hidden="true" />
                    ) : runtime.stage === 'error' ? (
                      <AlertTriangle size={15} style={{ color: 'var(--err)' }} aria-hidden="true" />
                    ) : runtime.stage === 'ready' ? (
                      <CheckCircle2 size={15} style={{ color: 'var(--ok)' }} aria-hidden="true" />
                    ) : (
                      <Circle size={10} aria-hidden="true" />
                    )}
                    <span>{runtime.message}</span>
                  </>
                )}
              </span>

              <div className="row-wrap" style={{ gap: '6px' }}>
                {isRunning && (
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => {
                      pythonRunner.stopAndRestart();
                      setIsRunning(false);
                    }}
                  >
                    <Square size={14} aria-hidden="true" />
                    <span>Stop</span>
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={isRunning}
                  onClick={() => void handleRun()}
                  style={{ minWidth: '104px' }}
                >
                  {isRunning ? (
                    <Loader2 size={16} className="spin" aria-hidden="true" />
                  ) : (
                    <Play size={16} aria-hidden="true" />
                  )}
                  <span>{isRunning ? 'Running…' : 'Run'}</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Desktop Divider 2 */}
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize code and result panels"
          tabIndex={0}
          className="pane-resizer"
          onPointerDown={() => {
            draggingDivider.current = 1;
            document.body.style.cursor = 'col-resize';
          }}
          onKeyDown={(e) => handleDividerKey(1, e)}
        />

        {/* ================= PANEL 3: RESULT ================= */}
        <section
          className={`workspace-pane ${mobileTab === 'result' ? 'is-active' : ''}`}
          style={{ '--pane-w': `${panelWidths[2]}%` } as React.CSSProperties}
          aria-label="Result and preview panel"
        >
          <div className="pane-scroll">
            {/* Address bar (interactive route navigation for Flask, simple run bar for Python/HTML) */}
            {ticket.mode === 'flask' ? (
              <form
                className="address-bar"
                onSubmit={(e) => {
                  e.preventDefault();
                  const trimmed = addressInput.trim();
                  const cleaned = trimmed ? (trimmed.startsWith('/') ? trimmed : `/${trimmed}`) : '/';
                  if (runResult?.ok && activeClientTicketRef.current === ticket.id) {
                    void handlePreviewRequest(cleaned, 'GET');
                  } else {
                    setAddressInput(cleaned);
                    void handleRun(cleaned);
                  }
                }}
              >
                <span className="method-pill">{lastMethod}</span>
                <input
                  type="text"
                  className="address-input"
                  aria-label="Preview URL path"
                  value={addressInput}
                  onChange={(e) => setAddressInput(e.target.value)}
                  placeholder="/"
                />
                <button type="submit" className="btn btn-sm" disabled={isRunning} aria-label="Go to URL">
                  Go
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon"
                  disabled={isRunning}
                  onClick={() => void handleRun()}
                  aria-label="Re-run code"
                  title="Re-run code"
                >
                  <RefreshCw size={16} aria-hidden="true" />
                </button>
              </form>
            ) : (
              <div className="address-bar" style={{ justifyContent: 'space-between' }}>
                <div className="row-wrap" style={{ gap: '8px', minWidth: 0 }}>
                  <span className="method-pill">{ticket.mode === 'html' ? 'HTML' : 'PY'}</span>
                  <span className="muted" style={{ fontSize: 'var(--text-sm)', fontFamily: 'var(--font-mono)' }}>
                    {ticket.filename}
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={isRunning}
                  onClick={() => void handleRun()}
                >
                  <RefreshCw size={15} aria-hidden="true" />
                  <span>{runResult ? 'Re-run' : 'Run'}</span>
                </button>
              </div>
            )}

            {/* Preview */}
            {isRunning && !runResult ? (
              <div className="preview-frame-card">
                <div className="preview-empty">
                  <Loader2 size={24} className="spin" style={{ color: 'var(--accent)' }} aria-hidden="true" />
                  <strong>{runtime.message}</strong>
                  <span style={{ fontSize: 'var(--text-sm)' }}>
                    First run downloads Python & Flask once. You can keep reading the lesson while it loads.
                  </span>
                </div>
              </div>
            ) : runResult && runResult.ok ? (
              <PreviewFrame
                body={runResult.body}
                contentType={runResult.contentType}
                statusCode={runResult.statusCode}
                currentPath={runResult.path}
                onNavigate={(path) => void handlePreviewRequest(path, 'GET')}
                onFormSubmit={(action, method, form) => void handlePreviewRequest(action, method, form)}
              />
            ) : runResult?.error ? (
              <div className="error-card" role="alert">
                <div className="error-card-title">
                  <AlertTriangle size={18} aria-hidden="true" />
                  <span>
                    {runResult.error.errorType}
                    {runResult.error.line ? ` on line ${runResult.error.line}` : ''}
                  </span>
                </div>
                <p style={{ fontSize: 'var(--text-sm)' }}>
                  <RichText text={runResult.error.plainExplanation} />
                </p>
                <pre className="error-raw">{runResult.error.originalMessage}</pre>
              </div>
            ) : (
              <div className="preview-frame-card">
                <div className="preview-empty">
                  <Eye size={24} aria-hidden="true" />
                  <strong>Preview appears here</strong>
                  <span style={{ fontSize: 'var(--text-sm)' }}>
                    Write your solution in the Code tab, then press <strong>Run</strong>.
                  </span>
                  <button type="button" className="btn btn-primary" onClick={() => void handleRun()}>
                    <Play size={16} aria-hidden="true" />
                    <span>Run code</span>
                  </button>
                </div>
              </div>
            )}

            {/* Next ticket banner */}
            {allChecksPassed && (
              <div className="next-ticket-banner" role="status">
                <div className="row-wrap" style={{ color: 'var(--ok)', fontWeight: 700 }}>
                  <CheckCircle2 size={20} aria-hidden="true" />
                  <span>All {runResult?.checks.length} checks passed! Ticket complete.</span>
                </div>
                {nextStub && (
                  <a href={`#/ticket/${nextStub.id}`} className="btn btn-primary">
                    <span>
                      Next ticket: {nextStub.title}
                      {!isTicketImplemented(nextStub.id) ? ' (preview)' : ''}
                    </span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </a>
                )}
              </div>
            )}

            {/* Automated checks */}
            <div className="stack-sm">
              <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                <h2 style={{ fontSize: 'var(--text-base)' }}>Checks</h2>
                <span className={allChecksPassed ? 'badge badge--ok' : 'badge'}>
                  {runResult?.checks.length ? `${passedCount} / ${runResult.checks.length} passed` : 'Not run yet'}
                </span>
              </div>

              <div className="checks-list" role="list">
                {checksToShow.map((chk) => {
                  const hasRun = Boolean(runResult?.checks.length);
                  const cls = !hasRun
                    ? 'check-item'
                    : chk.passed
                      ? 'check-item check-item--pass'
                      : 'check-item check-item--fail';
                  return (
                    <div key={chk.id} className={cls} role="listitem">
                      {!hasRun ? (
                        <Circle size={17} className="check-icon-idle" aria-hidden="true" />
                      ) : chk.passed ? (
                        <CheckCircle2 size={17} className="check-icon-ok" aria-hidden="true" />
                      ) : (
                        <XCircle size={17} className="check-icon-fail" aria-hidden="true" />
                      )}
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 600 }}>
                          {hasRun ? (chk.passed ? 'Pass: ' : 'Fail: ') : ''}
                          {chk.label}
                        </div>
                        {chk.detail && <div className="check-detail">{chk.detail}</div>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Expandable Console & Traceback */}
            <details
              className="ticket-section exam-details"
              open={consoleOpen}
              onToggle={(e) => setConsoleOpen((e.target as HTMLDetailsElement).open)}
            >
              <summary>
                <span className="section-label" style={{ color: 'var(--text)' }}>
                  Console & traceback
                </span>
                <ChevronDown size={18} aria-hidden="true" />
              </summary>
              <div className="exam-body">
                {runResult?.stdout ? (
                  <pre className="code-sample">{runResult.stdout}</pre>
                ) : (
                  <p className="muted" style={{ fontSize: 'var(--text-xs)' }}>
                    No printed stdout output.
                  </p>
                )}
                {runResult?.stderr && <pre className="error-raw">{runResult.stderr}</pre>}
                {runResult?.error?.traceback && (
                  <pre className="error-raw">{runResult.error.traceback}</pre>
                )}
              </div>
            </details>
          </div>
        </section>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav
        className={`bottom-tabs ${kbOpen ? 'is-hidden-for-kb' : ''}`}
        role="tablist"
        aria-label="Ticket workspace tabs"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === 'learn'}
          className="bottom-tab"
          onClick={() => setMobileTab('learn')}
        >
          <BookOpen size={19} aria-hidden="true" />
          <span>Learn</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === 'code'}
          className="bottom-tab"
          onClick={() => setMobileTab('code')}
        >
          <Code2 size={19} aria-hidden="true" />
          <span>Code</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === 'result'}
          className="bottom-tab"
          onClick={() => setMobileTab('result')}
        >
          <Eye size={19} aria-hidden="true" />
          <span>Result</span>
          {allChecksPassed && <span className="tab-dot" aria-label="All checks passed" />}
        </button>
      </nav>

      {/* Help / Progressive Hints Drawer */}
      <HelpDrawer
        open={helpOpen}
        hints={ticket.hints}
        solutionCode={ticket.solutionCode}
        hintsUnlocked={progress.hintsUnlocked ?? 0}
        solutionViewed={Boolean(progress.solutionViewed)}
        onUnlockHint={(count) => onUpdateTicket(ticket.id, { hintsUnlocked: count })}
        onViewSolution={() => onUpdateTicket(ticket.id, { solutionViewed: true })}
        onUseSolution={() => onUpdateTicket(ticket.id, { code: ticket.solutionCode })}
        onClose={() => setHelpOpen(false)}
      />
    </div>
  );
}
