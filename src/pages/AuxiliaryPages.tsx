import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Code2,
  Download,
  Loader2,
  Maximize2,
  Minimize2,
  Play,
  Upload,
} from 'lucide-react';
import { ALL_TICKET_STUBS, getUnitById } from '../content/units';
import { COMPARISONS } from '../content/comparisons';
import { PLAYGROUND_STARTER } from '../content';
import { pythonRunner } from '../lib/pythonRunner';
import { exportProgressJson, parseImportedProgress } from '../lib/storage';
import { generateProgressPdf } from '../lib/pdfReport';
import { CodeEditor } from '../components/CodeEditor';
import { PreviewFrame } from '../components/PreviewFrame';
import { RichText } from '../components/RichText';
import type { AppState, RunResult } from '../types/curriculum';

export function PlaygroundPage({ state }: { state: AppState }) {
  const [code, setCode] = useState(PLAYGROUND_STARTER);
  const [path, setPath] = useState('/');
  const [result, setResult] = useState<RunResult | null>(null);
  const [running, setRunning] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    if (!fullscreen) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [fullscreen]);

  const runCode = async () => {
    setRunning(true);
    setFullscreen(false);
    const res = await pythonRunner.run({ code, mode: 'flask', path });
    setResult(res);
    setRunning(false);
  };

  const navigatePreview = async (nextPath: string, method = 'GET', form?: Record<string, string>) => {
    setRunning(true);
    let res = await pythonRunner.sendRequest({ path: nextPath, method, form });
    if (
      !res.ok &&
      res.error?.originalMessage?.includes('Run your code first before sending preview requests')
    ) {
      res = await pythonRunner.run({ code, mode: 'flask', path: nextPath, method });
    }
    setResult(res);
    setPath(nextPath);
    setRunning(false);
  };

  return (
    <main id="main-content" className="page-container playground-page">
      <a href="#/" className="back-link">
        <ArrowLeft size={16} aria-hidden="true" /> Home
      </a>
      <h1>Playground</h1>
      <p className="muted" style={{ marginTop: '6px' }}>
        Experiment freely with Flask and SQLite inside the browser sandbox.
      </p>

      <div className="playground-layout">
        <div className={`notice-card playground-editor-card ${fullscreen ? 'is-fullscreen' : ''}`}>
          <div className="editor-toolbar">
            <span className="editor-file-label">
              <Code2 size={15} style={{ color: 'var(--accent)' }} aria-hidden="true" /> app.py
            </span>
            <div className="editor-toolbar-actions">
              <button
                type="button"
                className={`btn btn-sm ${fullscreen ? 'btn-primary' : ''}`}
                onClick={() => setFullscreen((v) => !v)}
                aria-label={fullscreen ? 'Exit full screen editor' : 'Full screen coding'}
              >
                {fullscreen ? <Minimize2 size={15} aria-hidden="true" /> : <Maximize2 size={15} aria-hidden="true" />}
                <span className="editor-btn-label">{fullscreen ? 'Exit' : 'Full'}</span>
              </button>
              <button type="button" className="btn btn-primary btn-sm" disabled={running} onClick={runCode}>
                {running ? <Loader2 size={15} className="spin" aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
                <span>{running ? 'Running…' : 'Run'}</span>
              </button>
            </div>
          </div>
          <div className="editor-body">
            <CodeEditor value={code} language="python" theme={state.theme} onChange={setCode} onRunShortcut={runCode} />
          </div>
        </div>

        <div className="stack-md">
          {result?.ok ? (
            <PreviewFrame
              body={result.body}
              contentType={result.contentType}
              statusCode={result.statusCode}
              currentPath={result.path}
              onNavigate={(p) => void navigatePreview(p, 'GET')}
              onFormSubmit={(a, m, f) => void navigatePreview(a, m, f)}
            />
          ) : result?.error ? (
            <div className="error-card" role="alert">
              <div className="error-card-title">
                <AlertTriangle size={18} aria-hidden="true" />
                <span>{result.error.errorType}</span>
              </div>
              <p style={{ fontSize: 'var(--text-sm)' }}>
                <RichText text={result.error.plainExplanation} />
              </p>
              <pre className="error-raw">{result.error.originalMessage}</pre>
            </div>
          ) : (
            <div className="notice-card">
              <p className="muted">Press <strong>Run</strong> to start your Flask playground app.</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

export function ProgressPage({
  state,
  onUpdateProfile,
  onImportState,
}: {
  state: AppState;
  onUpdateProfile: (name: string, roll: string) => void;
  onImportState: (next: AppState) => void;
}) {
  const [importMsg, setImportMsg] = useState<string | null>(null);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [pdfMsg, setPdfMsg] = useState<string | null>(null);
  const completed = ALL_TICKET_STUBS.filter((t) => state.tickets[t.id]?.completed);

  const downloadFile = (filename: string, content: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPdf = async () => {
    setPdfBusy(true);
    setPdfMsg(null);
    try {
      const filename = await generateProgressPdf(state);
      setPdfMsg(`Downloaded ${filename}.`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      setPdfMsg(`Could not generate the PDF: ${msg}`);
    } finally {
      setPdfBusy(false);
    }
  };

  return (
    <main id="main-content" className="page-container stack-md">
      <a href="#/" className="back-link">
        <ArrowLeft size={16} aria-hidden="true" /> Home
      </a>
      <h1>Progress & report</h1>
      <p className="muted">
        Progress is saved only on this device. This report is <strong>self-reported practice</strong>; final lab marks come from your teacher’s check or viva.
      </p>

      <section className="notice-card stack-md">
        <h2 style={{ fontSize: 'var(--text-lg)' }}>Student details</h2>
        <div className="unit-grid">
          <label className="stack-sm">
            <span style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>Full name</span>
            <input
              type="text"
              className="address-input"
              value={state.studentName}
              onChange={(e) => onUpdateProfile(e.target.value, state.rollNumber)}
              placeholder="e.g., Priya Deshmukh"
            />
          </label>
          <label className="stack-sm">
            <span style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>Roll number</span>
            <input
              type="text"
              className="address-input"
              value={state.rollNumber}
              onChange={(e) => onUpdateProfile(state.studentName, e.target.value)}
              placeholder="e.g., BCA24018"
            />
          </label>
        </div>

        <div className="row-wrap">
          <button
            type="button"
            className="btn btn-primary"
            disabled={pdfBusy}
            onClick={() => void handleDownloadPdf()}
          >
            {pdfBusy ? (
              <Loader2 size={16} className="spin" aria-hidden="true" />
            ) : (
              <Download size={16} aria-hidden="true" />
            )}
            <span>{pdfBusy ? 'Generating PDF…' : 'Download PDF report'}</span>
          </button>
          <button
            type="button"
            className="btn"
            onClick={() =>
              downloadFile('flaskpath-backup.json', exportProgressJson(state), 'application/json')
            }
          >
            <Download size={16} aria-hidden="true" />
            <span>Export backup (.json)</span>
          </button>
          <label className="btn" style={{ cursor: 'pointer' }}>
            <Upload size={16} aria-hidden="true" />
            <span>Import backup</span>
            <input
              type="file"
              accept="application/json"
              className="sr-only"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const text = await file.text();
                const parsed = parseImportedProgress(text);
                if (parsed) {
                  onImportState(parsed);
                  setImportMsg('Backup restored successfully.');
                } else {
                  setImportMsg('Could not read that backup file.');
                }
              }}
            />
          </label>
        </div>
        {(pdfMsg || importMsg) && (
          <p style={{ fontSize: 'var(--text-sm)' }} role="status">
            {pdfMsg || importMsg}
          </p>
        )}
      </section>

      <section className="notice-card stack-sm">
        <h2 style={{ fontSize: 'var(--text-lg)' }}>
          Completed tickets ({completed.length} / {ALL_TICKET_STUBS.length})
        </h2>
        {completed.length === 0 ? (
          <p className="muted">No tickets completed yet. Finish Unit II Ticket 1 to see it listed here.</p>
        ) : (
          <ul className="outcomes-list" style={{ listStyle: 'none', paddingLeft: 0 }}>
            {completed.map((t) => (
              <li key={t.id} className="row-wrap">
                <CheckCircle2 size={16} style={{ color: 'var(--ok)' }} aria-hidden="true" />
                <a href={`#/ticket/${t.id}`}>
                  {t.id}: {t.title}
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

export function RevisePage({ unitId }: { unitId: string }) {
  const unit = getUnitById(unitId);
  return (
    <main id="main-content" className="page-container stack-md">
      <a href={unit ? `#/unit/${unit.id}` : '#/'} className="back-link">
        <ArrowLeft size={16} aria-hidden="true" /> {unit ? `${unit.roman}` : 'Home'}
      </a>
      <div className="notice-card notice-card--pinned stack-sm">
        <span className="badge badge--warn">Full quiz bank coming in Step 4</span>
        <h1>{unit ? `${unit.roman} Exam Notes & Quiz` : 'Exam Revision'}</h1>
        <p className="muted">
          Each live ticket already includes an expandable <strong>Exam note</strong> with a definition and likely question. Full unit revision notes and interactive quizzes with explanations will be added in Step 4.
        </p>
      </div>
    </main>
  );
}

export function ComparePage({ slug }: { slug: string }) {
  const data = slug === 'mysql' ? COMPARISONS.mysql : COMPARISONS.django;
  return (
    <main id="main-content" className="page-container stack-md">
      <a href={`#/unit/${data.backUnit}`} className="back-link">
        <ArrowLeft size={16} aria-hidden="true" /> {data.backLabel}
      </a>
      <article className="notice-card notice-card--pinned stack-md">
        <div>
          <span className="badge">Syllabus companion reading</span>
          <h1 style={{ marginTop: '8px' }}>{data.title}</h1>
          <p className="muted" style={{ marginTop: '8px' }}>
            <RichText text={data.intro} />
          </p>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: 'var(--text-sm)',
              minWidth: '300px',
            }}
          >
            <thead>
              <tr style={{ borderBottom: '2px solid var(--border-ui)', textAlign: 'left' }}>
                <th style={{ padding: '10px 8px' }}>Feature</th>
                <th style={{ padding: '10px 8px' }}>{data.labLabel}</th>
                <th style={{ padding: '10px 8px' }}>{data.syllabusLabel}</th>
              </tr>
            </thead>
            <tbody>
              {data.rows.map((row) => (
                <tr key={row.aspect} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '10px 8px', fontWeight: 600 }}>{row.aspect}</td>
                  <td style={{ padding: '10px 8px' }}>{row.labTool}</td>
                  <td style={{ padding: '10px 8px' }}>{row.syllabusTool}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="stack-sm">
          <h2 style={{ fontSize: 'var(--text-lg)' }}>When to use which?</h2>
          <ul className="outcomes-list">
            {data.whenToUse.map((line) => (
              <li key={line}>
                <RichText text={line} />
              </li>
            ))}
          </ul>
        </div>

        <div className="ticket-section ticket-section--request">
          <span className="section-label">Likely exam question</span>
          <p>
            <strong>{data.examQuestion}</strong>
          </p>
          <p className="muted">
            <RichText text={data.examAnswer} />
          </p>
        </div>
      </article>
    </main>
  );
}

export function HelpPage() {
  return (
    <main id="main-content" className="page-container stack-md">
      <a href="#/" className="back-link">
        <ArrowLeft size={16} aria-hidden="true" /> Home
      </a>
      <h1>Help & common errors</h1>
      <section className="notice-card stack-sm">
        <h2 style={{ fontSize: 'var(--text-lg)' }}>How FlaskPath works</h2>
        <ul className="outcomes-list">
          <li>Read the <strong>Client request</strong>, <strong>Learn</strong> note, and answer <strong>Predict</strong>.</li>
          <li>Write your code in the <strong>Code</strong> tab. Use the symbol strip above the Run button on phones.</li>
          <li>Press <strong>Run</strong>. The first run downloads Pyodide and Flask once; lessons stay readable offline.</li>
          <li>If code loops forever, FlaskPath stops it after <strong>10 seconds</strong> and restarts the worker.</li>
          <li>Need help? Open <strong>Hints</strong> for 3 progressive clues before revealing the solution.</li>
        </ul>
      </section>
      <section className="notice-card stack-sm">
        <h2 style={{ fontSize: 'var(--text-lg)' }}>Common Python & Flask errors</h2>
        <ul className="outcomes-list">
          <li><strong>404 Not Found:</strong> No `@app.route(...)` matches the URL in the address bar.</li>
          <li><strong>SyntaxError:</strong> Missing colon `:`, quote, bracket, or comma.</li>
          <li><strong>IndentationError:</strong> Lines inside `def`, `if`, or `for` are not aligned by 4 spaces.</li>
          <li><strong>NameError:</strong> Variable or import spelling/case does not match (Python is case-sensitive).</li>
        </ul>
      </section>
    </main>
  );
}
