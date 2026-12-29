import { useState } from 'react';
import { ArrowLeft, Download, Upload } from 'lucide-react';
import { PassStamp } from '../components/PassStamp';
import { RichText } from '../components/RichText';
import { StatusMark } from '../components/StatusMark';
import { COMPARISONS } from '../content/comparisons';
import { COMMON_ERRORS, GLOSSARY, HOW_IT_WORKS } from '../content/help';
import { UNITS } from '../content/units';
import { TOTAL_TICKETS, countPassed, formatDay, ticketStatus } from '../lib/progress';
import { exportProgressJson, parseImportedProgress } from '../lib/storage';
import type { AppState } from '../types/curriculum';

export function ProgressPage({
  state,
  onUpdateProfile,
  onImportState,
}: {
  state: AppState;
  onUpdateProfile: (name: string, roll: string) => void;
  onImportState: (next: AppState) => void;
}) {
  const [pending, setPending] = useState<AppState | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);
  const passed = countPassed(state);
  const missingDetails = !state.studentName.trim() || !state.rollNumber.trim();

  const downloadPdf = async () => {
    setBusy(true);
    setMessage(null);
    try {
      // The PDF library is large, so it loads only when someone asks for a report.
      const { generateProgressPdf } = await import('../lib/pdfReport');
      const filename = await generateProgressPdf(state);
      setMessage({ tone: 'ok', text: `Downloaded ${filename}.` });
    } catch (err) {
      const reason = err instanceof Error ? err.message : 'unknown error';
      setMessage({ tone: 'err', text: `The report could not be made (${reason}). Check your connection and try again.` });
    } finally {
      setBusy(false);
    }
  };

  const downloadBackup = () => {
    const url = URL.createObjectURL(new Blob([exportProgressJson(state)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'flaskpath-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    setMessage({ tone: 'ok', text: 'Downloaded flaskpath-backup.json.' });
  };

  const readBackup = async (file: File) => {
    const parsed = parseImportedProgress(await file.text());
    if (parsed) {
      setPending(parsed);
      setMessage(null);
    } else {
      setMessage({
        tone: 'err',
        text: 'That file is not a FlaskPath backup. Choose the flaskpath-backup.json file you downloaded earlier.',
      });
    }
  };

  return (
    <main id="main-content" className="page" tabIndex={-1}>
      <header className="page-head">
        <h1>
          {passed} of {TOTAL_TICKETS} tickets passed
        </h1>
        <p className="lede">
          This is a record of your own practice, saved only on this device. Your marks come from your teacher’s lab check
          or viva.
        </p>
      </header>

      <div className="progress-layout">
        <section aria-labelledby="record-title">
          <h2 id="record-title" className="sr-only">
            Ticket record
          </h2>
          {UNITS.map((unit) => {
            const done = countPassed(state, unit.tickets);
            return (
              <details key={unit.id} className="record" open={done > 0 && done < unit.tickets.length}>
                <summary>
                  <span className="record-name">
                    {unit.roman}: {unit.shortTitle}
                  </span>
                  <span className="meter" aria-hidden="true">
                    {unit.tickets.map((t) => (
                      <i key={t.id} className={state.tickets[t.id]?.completed ? 'is-on' : ''} />
                    ))}
                  </span>
                  <span className="record-count">
                    {done} of {unit.tickets.length}
                  </span>
                </summary>
                <ul>
                  {unit.tickets.map((t) => {
                    const p = state.tickets[t.id];
                    const status = ticketStatus(state, t.id);
                    return (
                      <li key={t.id}>
                        <a href={`#/ticket/${t.id}`}>
                          {t.order}. {t.title}
                        </a>
                        <span className="record-date">
                          {status === 'passed' && p?.completedAt ? formatDay(p.completedAt) : ''}
                        </span>
                        <StatusMark status={status} size={16} />
                      </li>
                    );
                  })}
                </ul>
              </details>
            );
          })}
        </section>

        <aside className="stack-lg">
          <section className="sheet">
            <h2>Report for your teacher</h2>
            <label className="field">
              <span>Full name</span>
              <input
                type="text"
                className="input"
                autoComplete="name"
                value={state.studentName}
                onChange={(e) => onUpdateProfile(e.target.value, state.rollNumber)}
              />
            </label>
            <label className="field">
              <span>Roll number</span>
              <input
                type="text"
                className="input"
                autoComplete="off"
                value={state.rollNumber}
                onChange={(e) => onUpdateProfile(state.studentName, e.target.value)}
              />
            </label>
            {missingDetails && <p className="muted">Add both so your teacher can tell whose report it is.</p>}
            <button type="button" className="btn btn-primary" disabled={busy} onClick={() => void downloadPdf()}>
              <Download size={17} aria-hidden="true" />
              <span>{busy ? 'Making your report' : 'Download PDF report'}</span>
            </button>
          </section>

          <section className="sheet">
            <h2>Move to another device</h2>
            <p className="muted">Download a backup here, then open it on the other phone or computer.</p>
            <div className="stack">
              <button type="button" className="btn" onClick={downloadBackup}>
                <Download size={17} aria-hidden="true" />
                <span>Download backup</span>
              </button>
              <label className="btn btn-file">
                <Upload size={17} aria-hidden="true" />
                <span>Open a backup</span>
                <input
                  type="file"
                  accept="application/json,.json"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (file) void readBackup(file);
                  }}
                />
              </label>
            </div>
            {pending && (
              <div className="confirm-bar" role="alert">
                <span>
                  This replaces the work on this device ({passed} passed) with the backup ({countPassed(pending)} passed).
                </span>
                <div className="row">
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => {
                      onImportState(pending);
                      setPending(null);
                      setMessage({ tone: 'ok', text: 'Backup opened. Your board is up to date.' });
                    }}
                  >
                    Replace
                  </button>
                  <button type="button" className="btn" onClick={() => setPending(null)}>
                    Keep this device
                  </button>
                </div>
              </div>
            )}
          </section>

          <div role="status">
            {message && <p className={`callout callout--${message.tone}`}>{message.text}</p>}
          </div>
          {passed === TOTAL_TICKETS && <PassStamp />}
        </aside>
      </div>
    </main>
  );
}

export function ComparePage({ slug }: { slug: string }) {
  const data = slug === 'mysql' ? COMPARISONS.mysql : COMPARISONS.django;
  return (
    <main id="main-content" className="page page--reading" tabIndex={-1}>
      <a href={`#/unit/${data.backUnit}`} className="back-link">
        <ArrowLeft size={17} aria-hidden="true" /> {data.backLabel.replace('Back to ', '')}
      </a>
      <header className="page-head">
        <h1>{data.title}</h1>
        <p className="lede">
          <RichText text={data.intro} />
        </p>
      </header>

      <table className="compare">
        <thead>
          <tr>
            <th scope="col">Feature</th>
            <th scope="col">{data.labLabel}</th>
            <th scope="col">{data.syllabusLabel}</th>
          </tr>
        </thead>
        <tbody>
          {data.rows.map((row) => (
            <tr key={row.aspect}>
              <th scope="row">{row.aspect}</th>
              <td data-label={data.labLabel}>
                <RichText text={row.labTool} />
              </td>
              <td data-label={data.syllabusLabel}>
                <RichText text={row.syllabusTool} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <section className="stack">
        <h2>When to use which</h2>
        <ul className="plain-list">
          {data.whenToUse.map((line) => (
            <li key={line}>
              <RichText text={line} />
            </li>
          ))}
        </ul>
      </section>

      <section className="stack">
        <h2>Likely exam question</h2>
        <details className="reveal">
          <summary>
            <span>{data.examQuestion}</span>
          </summary>
          <p>
            <RichText text={data.examAnswer} />
          </p>
        </details>
      </section>
    </main>
  );
}

export function HelpPage() {
  return (
    <main id="main-content" className="page page--reading" tabIndex={-1}>
      <header className="page-head">
        <h1>Help</h1>
        <p className="lede">How a ticket works, what common errors mean, and the words used in the lessons.</p>
      </header>
      <nav className="row" aria-label="On this page">
        <button type="button" className="btn" onClick={() => document.getElementById('errors')?.scrollIntoView()}>
          Common errors
        </button>
        <button type="button" className="btn" onClick={() => document.getElementById('glossary')?.scrollIntoView()}>
          Glossary
        </button>
      </nav>

      <section className="stack">
        <h2>How a ticket works</h2>
        <ol className="step-list">
          {HOW_IT_WORKS.map((line) => (
            <li key={line}>
              <RichText text={line} />
            </li>
          ))}
        </ol>
      </section>

      <section className="stack" id="errors">
        <h2>Common errors</h2>
        <dl className="terms">
          {COMMON_ERRORS.map((e) => (
            <div key={e.name}>
              <dt>{e.name}</dt>
              <dd>
                <RichText text={e.fix} />
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="stack" id="glossary">
        <h2>Glossary</h2>
        <dl className="terms">
          {GLOSSARY.map((g) => (
            <div key={g.term}>
              <dt>{g.term}</dt>
              <dd>
                <RichText text={g.meaning} />
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </main>
  );
}
