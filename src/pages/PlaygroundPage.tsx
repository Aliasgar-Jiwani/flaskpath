import { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, Play } from 'lucide-react';
import { CodeEditor } from '../components/CodeEditor';
import { ErrorCard } from '../components/ErrorCard';
import { PreviewFrame } from '../components/PreviewFrame';
import { RunLoading } from '../components/RunLoading';
import { PLAYGROUND_STARTER } from '../content';
import { pythonRunner, type RuntimeStatus } from '../lib/pythonRunner';
import type { AppState, RunResult } from '../types/curriculum';

interface PlaygroundPageProps {
  state: AppState;
  onSaveCode: (code: string | undefined) => void;
}

export function PlaygroundPage({ state, onSaveCode }: PlaygroundPageProps) {
  const code = state.playgroundCode ?? PLAYGROUND_STARTER;
  const [address, setAddress] = useState('/');
  const [method, setMethod] = useState('GET');
  const [result, setResult] = useState<RunResult | null>(null);
  const [ranCode, setRanCode] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [jump, setJump] = useState(0);
  const [runtime, setRuntime] = useState<RuntimeStatus>({ stage: 'idle', message: '' });
  const resultRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => pythonRunner.subscribe(setRuntime), []);

  useEffect(() => {
    if (!fullscreen) return;
    document.documentElement.classList.add('is-locked');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]')) setFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.classList.remove('is-locked');
      window.removeEventListener('keydown', onKey);
    };
  }, [fullscreen]);

  const cleanPath = (raw: string) => {
    const trimmed = raw.trim();
    return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  };

  const runCode = async (path = address) => {
    if (running) return;
    setRunning(true);
    setFullscreen(false);
    setMethod('GET');
    window.requestAnimationFrame(() => {
      if (window.innerWidth < 1024) resultRef.current?.scrollIntoView({ block: 'start' });
    });
    const target = cleanPath(path);
    const res = await pythonRunner.run({ code, mode: 'flask', path: target });
    setRanCode(code);
    setResult(res);
    setAddress(target);
    setRunning(false);
  };

  const request = async (path: string, verb = 'GET', form?: Record<string, string>) => {
    if (running) return;
    setRunning(true);
    setMethod(verb);
    let res = await pythonRunner.sendRequest({ path, method: verb, form });
    if (!res.ok && res.error?.originalMessage?.includes('Run your code first before sending preview requests')) {
      res = await pythonRunner.run({ code, mode: 'flask', path, method: verb });
      setRanCode(code);
    }
    setResult(res);
    setAddress(path);
    setRunning(false);
  };

  const stale = result !== null && ranCode !== null && ranCode !== code;

  return (
    <main id="main-content" className="page page--wide" tabIndex={-1}>
      <header className="page-head">
        <h1>Playground</h1>
        <p className="lede">A blank Flask app with SQLite, for trying your own ideas. Your code stays saved on this device.</p>
      </header>

      <div className="playground">
        <section className={`code-panel ${fullscreen ? 'is-fullscreen' : ''}`} aria-label="Code">
          <div className="editor-bar">
            <span className="file-tabs">
              <span className="file-tab" aria-current="true">
                app.py
              </span>
            </span>
            <div className="editor-tools">
              <button type="button" className="btn btn-quiet" onClick={() => setConfirmReset((v) => !v)}>
                Reset
              </button>
              <button
                type="button"
                className="btn btn-quiet btn-icon"
                onClick={() => setFullscreen((v) => !v)}
                aria-label={fullscreen ? 'Leave full screen' : 'Full screen editor'}
                title={fullscreen ? 'Leave full screen (Esc)' : 'Full screen editor'}
              >
                {fullscreen ? <Minimize2 size={18} aria-hidden="true" /> : <Maximize2 size={18} aria-hidden="true" />}
              </button>
            </div>
          </div>
          {confirmReset && (
            <div className="confirm-bar" role="alert">
              <span>Replace your playground code with the starter app?</span>
              <div className="row">
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => {
                    onSaveCode(undefined);
                    setConfirmReset(false);
                    setResult(null);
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
            <CodeEditor
              value={code}
              language="python"
              onChange={onSaveCode}
              onRunShortcut={() => void runCode()}
              errorLine={stale ? undefined : result?.error?.line}
              jumpToken={jump}
            />
          </div>
          <div className="run-bar">
            <span className="run-note">{stale ? 'Edited since the last run' : ''}</span>
            <button type="button" className="btn btn-primary btn-run" disabled={running} onClick={() => void runCode()}>
              <Play size={17} fill="currentColor" aria-hidden="true" />
              <span>{running ? 'Running' : 'Run'}</span>
              <kbd aria-hidden="true">Ctrl Enter</kbd>
            </button>
          </div>
        </section>

        <div className="stack playground-result" ref={resultRef}>
          {running && !result ? (
            <RunLoading stage={runtime.stage} needsFlask onStop={() => pythonRunner.stopAndRestart()} />
          ) : result?.ok ? (
            <PreviewFrame
              body={result.body}
              contentType={result.contentType}
              statusCode={result.statusCode}
              currentPath={result.path}
              onNavigate={(p) => void request(p)}
              onFormSubmit={(a, m, f) => void request(a, m, f)}
              bar={
                <form
                  className="address-bar"
                  onSubmit={(e) => {
                    e.preventDefault();
                    void request(cleanPath(address));
                  }}
                >
                  <span className="method">{method}</span>
                  <input
                    type="text"
                    className="input input--code"
                    aria-label="Address to open"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    autoCapitalize="off"
                    autoCorrect="off"
                    spellCheck={false}
                  />
                  <button type="submit" className="btn" disabled={running}>
                    Open
                  </button>
                </form>
              }
            />
          ) : result?.error ? (
            <ErrorCard error={result.error} onGoToLine={() => setJump((n) => n + 1)} />
          ) : (
            <div className="empty">
              <h2>Your page appears here</h2>
              <p>Press Run to start the app, then type an address such as /ping to open another route.</p>
            </div>
          )}
          {result?.stdout && (
            <section className="terminal" aria-label="Printed output">
              <h2>Printed output</h2>
              <pre>{result.stdout}</pre>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
