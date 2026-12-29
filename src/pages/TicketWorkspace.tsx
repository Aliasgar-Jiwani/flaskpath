import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Bug,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Code2,
  Eye,
  Keyboard,
  Lightbulb,
  Link2,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Square,
  WrapText,
  XCircle,
} from 'lucide-react';
import { ChoiceQuestion } from '../components/ChoiceQuestion';
import { CodeEditor } from '../components/CodeEditor';
import { CodeSample } from '../components/CodeSample';
import { ErrorCard } from '../components/ErrorCard';
import { HelpDrawer } from '../components/HelpDrawer';
import { PassStamp } from '../components/PassStamp';
import { PreviewFrame } from '../components/PreviewFrame';
import { RequestFlowDiagram } from '../components/RequestFlowDiagram';
import { RichText } from '../components/RichText';
import { RunLoading } from '../components/RunLoading';
import { getTicketContent } from '../content';
import { ALL_TICKET_STUBS, getUnitById } from '../content/units';
import { guessLanguage, languageFromFilename } from '../lib/highlight';
import { runHtmlTicket } from '../lib/htmlRunner';
import { TOTAL_TICKETS, countPassed, getNeighbours, getNextTicket, markJustPassed } from '../lib/progress';
import { pythonRunner, type RuntimeStatus } from '../lib/pythonRunner';
import type { AppState, CheckResult, RunResult, TicketProgress } from '../types/curriculum';

type MobileTab = 'learn' | 'code' | 'result';

type PanelWidths = [number, number, number];

const DEFAULT_WIDTHS: PanelWidths = [30, 40, 30];
const MIN_PANEL = 20;
/** Panel sizes survive moving between tickets. */
let savedWidths: PanelWidths = DEFAULT_WIDTHS;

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
  const [runtime, setRuntime] = useState<RuntimeStatus>({ stage: 'idle', message: '' });
  const [isRunning, setIsRunning] = useState(false);
  const [runResult, setRunResult] = useState<RunResult | null>(null);
  const [ranCode, setRanCode] = useState<string | null>(null);
  const [firstPass, setFirstPass] = useState(false);
  const [addressInput, setAddressInput] = useState(ticket?.defaultPath ?? '/');
  const [lastMethod, setLastMethod] = useState('GET');
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [openFile, setOpenFile] = useState<string | null>(null);
  const [jump, setJump] = useState(0);
  const [linkCopied, setLinkCopied] = useState(false);

  const [panelWidths, setPanelWidths] = useState<PanelWidths>(savedWidths);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const resultScrollRef = useRef<HTMLDivElement | null>(null);
  const activeClientTicketRef = useRef<string | null>(null);

  const progress = state.tickets[ticketId] ?? {};
  const code = ticket ? (progress.code ?? ticket.starterCode) : '';

  useEffect(() => {
    const unsub = pythonRunner.subscribe(setRuntime);
    return unsub;
  }, []);

  // The app mounts a fresh workspace for every ticket, so this runs once per ticket.
  useEffect(() => {
    if (ticket) onSetLastTicket(ticket.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    savedWidths = panelWidths;
  }, [panelWidths]);

  useEffect(() => {
    if (!codeFullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]')) setCodeFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [codeFullscreen]);

  // Lock page scroll while inside TicketWorkspace & track mobile virtual keyboard height
  useEffect(() => {
    document.documentElement.classList.add('is-locked');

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
      document.documentElement.classList.remove('is-locked');
      if (shell) shell.style.bottom = '';
      document.documentElement.style.setProperty('--kb-inset', '0px');
      vv?.removeEventListener('resize', syncViewport);
      vv?.removeEventListener('scroll', syncViewport);
      window.removeEventListener('resize', syncViewport);
    };
  }, []);

  const moveDivider = (index: 0 | 1, percent: number) => {
    setPanelWidths(([a, , c]) => {
      if (index === 0) {
        const first = Math.max(MIN_PANEL, Math.min(percent, 100 - c - MIN_PANEL));
        return [first, 100 - first - c, c];
      }
      const third = Math.max(MIN_PANEL, Math.min(100 - percent, 100 - a - MIN_PANEL));
      return [a, 100 - a - third, third];
    });
  };

  const dividerProps = (index: 0 | 1) => {
    const position = index === 0 ? panelWidths[0] : panelWidths[0] + panelWidths[1];
    return {
      role: 'separator' as const,
      'aria-orientation': 'vertical' as const,
      'aria-valuenow': Math.round(position),
      'aria-valuemin': MIN_PANEL,
      'aria-valuemax': 100 - MIN_PANEL,
      tabIndex: 0,
      className: 'pane-resizer',
      title: 'Drag to resize. Double-click to reset.',
      // Capturing the pointer keeps the drag going over the preview, which is a separate document.
      onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
      },
      onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
        if (!e.currentTarget.hasPointerCapture(e.pointerId) || !containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        moveDivider(index, ((e.clientX - rect.left) / rect.width) * 100);
      },
      onDoubleClick: () => setPanelWidths(DEFAULT_WIDTHS),
      onKeyDown: (e: React.KeyboardEvent) => {
        const delta = e.key === 'ArrowLeft' ? -2 : e.key === 'ArrowRight' ? 2 : 0;
        if (!delta) return;
        e.preventDefault();
        moveDivider(index, position + delta);
      },
    };
  };

  const recordPass = () => {
    if (!ticket) return;
    if (!progress.completed) {
      markJustPassed(ticket.id);
      setFirstPass(true);
    }
    onUpdateTicket(ticket.id, {
      completed: true,
      completedAt: progress.completedAt ?? new Date().toISOString(),
    });
  };

  const handleRun = async (pathOverride?: string) => {
    if (!ticket || isRunning) return;
    setIsRunning(true);
    setCodeFullscreen(false);
    setMobileTab('result');
    setLastMethod('GET');
    setFirstPass(false);
    setRanCode(code);
    resultScrollRef.current?.scrollTo({ top: 0 });
    const rawPath = (pathOverride ?? addressInput).trim();
    const targetPath = rawPath ? (rawPath.startsWith('/') ? rawPath : `/${rawPath}`) : ticket.defaultPath;

    if (ticket.mode === 'html') {
      const htmlResult = runHtmlTicket(code, ticket.htmlChecks ?? [], targetPath);
      activeClientTicketRef.current = null;
      setRunResult(htmlResult);
      setAddressInput(targetPath);
      if (htmlResult.checks.length > 0 && htmlResult.checks.every((c) => c.passed)) {
        recordPass();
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
    if (result.stderr) {
      setConsoleOpen(true);
    }
    if (result.checks.length > 0 && result.checks.every((c) => c.passed) && result.ok) {
      recordPass();
    }
    setIsRunning(false);
  };

  const handlePreviewRequest = async (path: string, method = 'GET', form?: Record<string, string>) => {
    if (!ticket || isRunning) return;
    if (ticket.mode !== 'flask' || activeClientTicketRef.current !== ticket.id) {
      await handleRun(path);
      return;
    }
    setIsRunning(true);
    setLastMethod(method);
    let res = await pythonRunner.sendRequest({ path, method, form });
    // Recover if the worker was restarted and lost its test client.
    if (!res.ok && res.error?.originalMessage?.includes('Run your code first before sending preview requests')) {
      res = await pythonRunner.run({
        code,
        mode: ticket.mode,
        path,
        method,
        extraFiles: ticket.extraFiles,
        checkScript: ticket.checkScript,
      });
      setRanCode(code);
      activeClientTicketRef.current = res.ok ? ticket.id : null;
    }
    // Moving between pages in the preview keeps the last check results.
    setRunResult((prev) => ({
      ...res,
      checks: res.checks.length > 0 ? res.checks : (prev?.checks ?? []),
    }));
    setAddressInput(path);
    setIsRunning(false);
  };

  if (!ticket || !stub || !unit) {
    return (
      <main id="main-content" className="page" tabIndex={-1}>
        <h1>That ticket does not exist</h1>
        <p className="lede">The link may be old or mistyped. Tickets are numbered u1-1 to u4-8.</p>
        <a href="#/" className="btn btn-primary">
          Go to your board
        </a>
      </main>
    );
  }

  const { prev: prevTicket, next: nextTicket } = getNeighbours(ticket.id);
  const passedTotal = countPassed(state);
  // After the last ticket, point to anything still unfinished.
  const upNext = nextTicket ?? getNextTicket(state);

  const hasChecks = Boolean(runResult?.checks.length);
  const checks: CheckResult[] = hasChecks
    ? runResult!.checks
    : ticket.checkPreviews.map((c) => ({ id: c.id, label: c.label, passed: false }));
  const passedChecks = hasChecks ? checks.filter((c) => c.passed).length : 0;
  const firstFail = hasChecks ? checks.find((c) => !c.passed) : undefined;
  const allPassed = Boolean(runResult?.ok && hasChecks && !firstFail);
  const stale = runResult !== null && ranCode !== null && ranCode !== code;
  const extraFiles = Object.entries(ticket.extraFiles ?? {});
  const extraFile = extraFiles.find(([name]) => name === openFile);

  const goToErrorLine = () => {
    setOpenFile(null);
    setMobileTab('code');
    // Wait for the code panel to be visible, or the editor cannot scroll or take focus.
    window.requestAnimationFrame(() => setJump((n) => n + 1));
  };

  const stopRun = () => {
    pythonRunner.stopAndRestart();
    setIsRunning(false);
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      // Clipboard access can be refused; the address bar still has the link.
    }
  };

  const runNote = isRunning
    ? 'Running'
    : stale
      ? 'Edited since the last run'
      : ticket.mode === 'html' || runtime.stage === 'ready'
        ? 'Saved on this device'
        : runtime.stage === 'error'
          ? runtime.message
          : 'Downloads Python first';

  const [a, b, c] = panelWidths;

  return (
    <main id="main-content" className="workspace-shell" tabIndex={-1}>
      <div
        className="workspace-panels"
        ref={containerRef}
        style={{ '--cols': `minmax(0, ${a}fr) 9px minmax(0, ${b}fr) 9px minmax(0, ${c}fr)` } as React.CSSProperties}
      >
        <section className={`pane pane--lesson ${mobileTab === 'learn' ? 'is-active' : ''}`} aria-label="Lesson">
          <div className="lesson-top">
            <div className="lesson-nav">
              <a href={`#/unit/${ticket.unitId}`}>
                <ArrowLeft size={17} aria-hidden="true" />
                <span>
                  {unit.roman}
                  <span className="only-panels">
                    , ticket {ticket.order} of {unit.tickets.length}
                  </span>
                </span>
              </a>
              <div className="lesson-nav-tools">
                <button
                  type="button"
                  onClick={() => void copyLink()}
                  aria-label="Copy link to this ticket"
                  title="Copy link to this ticket"
                >
                  <Link2 size={19} aria-hidden="true" />
                </button>
                {prevTicket ? (
                  <a href={`#/ticket/${prevTicket.id}`} aria-label={`Previous ticket: ${prevTicket.title}`} title={prevTicket.title}>
                    <ChevronLeft size={21} aria-hidden="true" />
                  </a>
                ) : null}
                {nextTicket ? (
                  <a href={`#/ticket/${nextTicket.id}`} aria-label={`Next ticket: ${nextTicket.title}`} title={nextTicket.title}>
                    <ChevronRight size={21} aria-hidden="true" />
                  </a>
                ) : null}
              </div>
              <span className={`copied ${linkCopied ? 'is-shown' : ''}`} role="status">
                {linkCopied ? 'Link copied' : ''}
              </span>
            </div>
            <h1>{stub.title}</h1>
            <div className="notice">
              <h2>
                {stub.isBugClinic ? (
                  <>
                    <Bug size={18} aria-hidden="true" /> Bug report
                  </>
                ) : (
                  'The request'
                )}
              </h2>
              <p>
                <RichText text={ticket.request.replace(/^Bug Clinic!\s*/, '')} />
              </p>
              {progress.completed && <PassStamp date={progress.completedAt} />}
            </div>
          </div>

          <div className="lesson-body">
            <section>
              <h2>Learn</h2>
              {ticket.learn.summary.map((para, i) => (
                <p key={i}>
                  <RichText text={para} />
                </p>
              ))}
              <h3>{(ticket.learn.exampleLabel ?? 'Example').replace(/^Example:\s*(.)/, (_m, ch: string) => ch.toUpperCase())}</h3>
              <CodeSample
                code={ticket.learn.exampleCode}
                language={guessLanguage(ticket.learn.exampleCode, ticket.language)}
              />
            </section>

            {ticket.learn.flow && (
              <section>
                <h2>How the request travels</h2>
                <RequestFlowDiagram spec={ticket.learn.flow} />
              </section>
            )}

            <section>
              <h2>Predict before you code</h2>
              <ChoiceQuestion
                question={ticket.predict}
                choice={progress.predictChoice}
                checked={Boolean(progress.predictChecked)}
                onChoose={(i) => onUpdateTicket(ticket.id, { predictChoice: i, predictChecked: false })}
                onCheck={() => onUpdateTicket(ticket.id, { predictChecked: true })}
              />
            </section>

            <section>
              <h2>For the exam</h2>
              <p>
                <RichText text={ticket.examNote.definition} />
              </p>
              <details className="reveal">
                <summary>
                  <span>
                    <RichText text={ticket.examNote.likelyQuestion} />
                  </span>
                </summary>
                <p>
                  <RichText text={ticket.examNote.modelAnswer} />
                </p>
              </details>
            </section>

            <button type="button" className="btn btn-primary btn-large only-tabs" onClick={() => setMobileTab('code')}>
              Write the code
            </button>
          </div>
        </section>

        <div {...dividerProps(0)} aria-label="Resize lesson and code panels" />

        <section
          className={`pane pane--code ${mobileTab === 'code' ? 'is-active' : ''} ${codeFullscreen ? 'is-fullscreen' : ''}`}
          aria-label="Code"
        >
          <div className="editor-bar">
            <div className="file-tabs" role="group" aria-label="Files">
              <button type="button" className="file-tab" aria-pressed={!extraFile} onClick={() => setOpenFile(null)}>
                {ticket.filename}
              </button>
              {extraFiles.map(([name]) => (
                <button
                  key={name}
                  type="button"
                  className="file-tab"
                  aria-pressed={openFile === name}
                  onClick={() => setOpenFile(name)}
                  title={`${name} (read only)`}
                >
                  {name}
                </button>
              ))}
            </div>
            <div className="editor-tools">
              <button
                type="button"
                className="btn btn-quiet btn-icon only-panels"
                aria-pressed={lineWrap}
                onClick={() => setLineWrap((v) => !v)}
                aria-label="Wrap long lines"
                title="Wrap long lines"
              >
                <WrapText size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="btn btn-quiet btn-icon only-panels"
                aria-pressed={showDesktopKeys}
                onClick={() => setShowDesktopKeys((v) => !v)}
                aria-label="Show symbol keys"
                title="Show symbol keys"
              >
                <Keyboard size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="btn btn-quiet btn-icon"
                aria-expanded={confirmReset}
                onClick={() => setConfirmReset((v) => !v)}
                aria-label="Reset to starter code"
                title="Reset to starter code"
              >
                <RotateCcw size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="btn btn-quiet btn-icon"
                onClick={() => setCodeFullscreen((v) => !v)}
                aria-label={codeFullscreen ? 'Leave full screen' : 'Full screen editor'}
                title={codeFullscreen ? 'Leave full screen (Esc)' : 'Full screen editor'}
              >
                {codeFullscreen ? <Minimize2 size={18} aria-hidden="true" /> : <Maximize2 size={18} aria-hidden="true" />}
              </button>
            </div>
          </div>

          {confirmReset && (
            <div className="confirm-bar" role="alert">
              <span>Replace your code with the starter code?</span>
              <div className="row">
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => {
                    onUpdateTicket(ticket.id, { code: undefined });
                    setConfirmReset(false);
                    setRunResult(null);
                  }}
                >
                  Reset code
                </button>
                <button type="button" className="btn" onClick={() => setConfirmReset(false)}>
                  Keep my code
                </button>
              </div>
            </div>
          )}

          <div className="editor-body">
            {extraFile ? (
              <>
                <p className="readonly-note">
                  This file is ready for you. Your work goes in {ticket.filename}.
                </p>
                <CodeEditor
                  key={extraFile[0]}
                  value={extraFile[1]}
                  language={languageFromFilename(extraFile[0])}
                  lineWrap={lineWrap}
                  label={`${extraFile[0]}, read only`}
                  readOnly
                />
              </>
            ) : (
              <CodeEditor
                key={ticket.filename}
                value={code}
                language={ticket.language}
                onChange={(next) => onUpdateTicket(ticket.id, { code: next })}
                onRunShortcut={() => void handleRun()}
                showExtraKeys={showDesktopKeys}
                lineWrap={lineWrap}
                errorLine={stale ? undefined : runResult?.error?.line}
                jumpToken={jump}
              />
            )}
          </div>

          <div className={`run-bar ${kbOpen || codeFullscreen ? 'is-lifted' : ''}`}>
            <button type="button" className="btn" onClick={() => setHelpOpen(true)}>
              <Lightbulb size={18} aria-hidden="true" />
              <span>Hints</span>
              {Boolean(progress.hintsUnlocked) && <span className="muted">{progress.hintsUnlocked} of 3</span>}
            </button>
            <span className="run-note" aria-live="polite">
              {runNote}
            </span>
            {isRunning ? (
              <button type="button" className="btn btn-danger btn-run" onClick={stopRun}>
                <Square size={15} fill="currentColor" aria-hidden="true" />
                <span>Stop</span>
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary btn-run"
                onClick={() => void handleRun()}
                title="Run (Ctrl Enter)"
              >
                <Play size={17} fill="currentColor" aria-hidden="true" />
                <span>Run</span>
                <kbd aria-hidden="true">Ctrl Enter</kbd>
              </button>
            )}
          </div>
        </section>

        <div {...dividerProps(1)} aria-label="Resize code and result panels" />

        <section className={`pane pane--result ${mobileTab === 'result' ? 'is-active' : ''}`} aria-label="Result">
          <div className="result-scroll" ref={resultScrollRef}>
            {isRunning && ticket.mode !== 'html' && (!runResult || stale || runtime.stage !== 'running') ? (
              <RunLoading stage={runtime.stage} needsFlask={ticket.mode === 'flask'} onStop={stopRun} />
            ) : null}

            {allPassed && !stale && (
              <section className="verdict verdict--pass" role="status">
                <PassStamp date={progress.completedAt} animate={firstPass} />
                <div>
                  <h2>All {checks.length} checks passed</h2>
                  <p>
                    {firstPass
                      ? `Pinned to your board. That makes ${passedTotal} of ${TOTAL_TICKETS}.`
                      : 'This notice is on your board.'}
                  </p>
                </div>
                {upNext ? (
                  <a href={`#/ticket/${upNext.id}`} className="btn btn-primary btn-large">
                    Next ticket: {upNext.title}
                  </a>
                ) : (
                  <a href="#/progress" className="btn btn-primary btn-large">
                    Get your report
                  </a>
                )}
              </section>
            )}

            {firstFail && runResult?.ok && (
              <section className="verdict verdict--fix" role="status">
                <h2>
                  {passedChecks} of {checks.length} checks passed
                </h2>
                <p>
                  <strong>Fix this next:</strong> <RichText text={firstFail.label} />
                </p>
                {firstFail.detail && (
                  <p className="verdict-detail">
                    <RichText text={firstFail.detail} />
                  </p>
                )}
                <button type="button" className="btn only-tabs" onClick={() => setMobileTab('code')}>
                  Back to the code
                </button>
              </section>
            )}

            {runResult?.error && <ErrorCard error={runResult.error} onGoToLine={goToErrorLine} />}

            {runResult?.ok && ticket.mode === 'python' && (
              <section className="terminal" aria-label="Program output">
                <h2>Output of {ticket.filename}</h2>
                {runResult.stdout ? (
                  <pre>{runResult.stdout}</pre>
                ) : (
                  <p>Your code ran but printed nothing. Use print() to see a value here.</p>
                )}
              </section>
            )}

            {runResult?.ok && ticket.mode !== 'python' && (
              <PreviewFrame
                body={runResult.body}
                contentType={runResult.contentType}
                statusCode={runResult.statusCode}
                currentPath={runResult.path}
                showStatus={ticket.mode === 'flask'}
                onNavigate={(path) => void handlePreviewRequest(path)}
                onFormSubmit={(action, method, form) => void handlePreviewRequest(action, method, form)}
                bar={
                  ticket.mode === 'flask' ? (
                    <form
                      className="address-bar"
                      onSubmit={(e) => {
                        e.preventDefault();
                        const trimmed = addressInput.trim();
                        void handlePreviewRequest(trimmed.startsWith('/') ? trimmed : `/${trimmed}`);
                      }}
                    >
                      <span className="method">{lastMethod}</span>
                      <input
                        type="text"
                        className="input input--code"
                        aria-label="Address to open"
                        value={addressInput}
                        onChange={(e) => setAddressInput(e.target.value)}
                        autoCapitalize="off"
                        autoCorrect="off"
                        spellCheck={false}
                      />
                      <button type="submit" className="btn" disabled={isRunning}>
                        Open
                      </button>
                    </form>
                  ) : undefined
                }
              />
            )}

            {!runResult && !isRunning && (
              <div className="empty">
                <h2>{ticket.mode === 'python' ? 'Your output appears here' : 'Your page appears here'}</h2>
                <p>Finish the code, then press Run. The checks below show what the client expects.</p>
                <button type="button" className="btn only-tabs" onClick={() => setMobileTab('code')}>
                  Open the code
                </button>
              </div>
            )}

            <section className="checks" aria-labelledby="checks-title">
              <div className="section-head">
                <h2 id="checks-title">Checks</h2>
                <p className="muted">
                  {stale && hasChecks
                    ? 'From your last run'
                    : hasChecks
                      ? `${passedChecks} of ${checks.length} passed`
                      : `${checks.length} to pass`}
                </p>
              </div>
              <ul>
                {checks.map((chk) => (
                  <li key={chk.id} className={!hasChecks ? '' : chk.passed ? 'is-pass' : 'is-fail'}>
                    {!hasChecks ? (
                      <Circle size={19} aria-hidden="true" />
                    ) : chk.passed ? (
                      <CheckCircle2 size={19} aria-label="Passed" />
                    ) : (
                      <XCircle size={19} aria-label="Failed" />
                    )}
                    <div>
                      <span>{chk.label}</span>
                      {hasChecks && !chk.passed && chk.detail && chk.id !== firstFail?.id && (
                        <p>
                          <RichText text={chk.detail} />
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            {runResult && (ticket.mode === 'flask' || runResult.stderr || runResult.error) && (
              <details
                className="reveal"
                open={consoleOpen}
                onToggle={(e) => setConsoleOpen(e.currentTarget.open)}
              >
                <summary>
                  <span>Console</span>
                </summary>
                {!runResult.stdout && !runResult.stderr && !runResult.error?.traceback && (
                  <p className="muted">Nothing was printed. Add print() to your code to see values here.</p>
                )}
                {runResult.stdout && <pre className="console-out">{runResult.stdout}</pre>}
                {runResult.stderr && <pre className="console-out">{runResult.stderr}</pre>}
                {runResult.error?.traceback && <pre className="console-out">{runResult.error.traceback}</pre>}
              </details>
            )}
          </div>
        </section>
      </div>

      <nav className={`bottom-tabs ${kbOpen ? 'is-hidden' : ''}`} aria-label="Ticket panels">
        <button type="button" aria-current={mobileTab === 'learn' ? 'true' : undefined} onClick={() => setMobileTab('learn')}>
          <BookOpen size={20} aria-hidden="true" />
          <span>Learn</span>
        </button>
        <button type="button" aria-current={mobileTab === 'code' ? 'true' : undefined} onClick={() => setMobileTab('code')}>
          <Code2 size={20} aria-hidden="true" />
          <span>Code</span>
        </button>
        <button type="button" aria-current={mobileTab === 'result' ? 'true' : undefined} onClick={() => setMobileTab('result')}>
          {allPassed ? <CheckCircle2 size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
          <span>{hasChecks ? `Result ${passedChecks}/${checks.length}` : 'Result'}</span>
        </button>
      </nav>

      <HelpDrawer
        open={helpOpen}
        hints={ticket.hints}
        solutionCode={ticket.solutionCode}
        language={ticket.language}
        hintsUnlocked={progress.hintsUnlocked ?? 0}
        solutionViewed={Boolean(progress.solutionViewed)}
        onUnlockHint={(count) => onUpdateTicket(ticket.id, { hintsUnlocked: count })}
        onViewSolution={() => onUpdateTicket(ticket.id, { solutionViewed: true })}
        onUseSolution={() => {
          setOpenFile(null);
          onUpdateTicket(ticket.id, { code: ticket.solutionCode });
        }}
        onClose={() => setHelpOpen(false)}
      />
    </main>
  );
}
