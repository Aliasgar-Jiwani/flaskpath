import { explainPythonTraceback } from './errorExplainer';
import type { RunResult, TicketMode } from '../types/curriculum';

export type RuntimeStage = 'idle' | 'loading-python' | 'loading-flask' | 'ready' | 'running' | 'error';

export interface RuntimeStatus {
  stage: RuntimeStage;
  message: string;
}

type StatusListener = (status: RuntimeStatus) => void;

const TIMEOUT_MS = 10_000;

interface PendingCall {
  resolve: (value: RunResult) => void;
  timer: number;
  path: string;
  method: string;
}

class PythonRunner {
  private worker: Worker | null = null;
  private nextId = 1;
  private pending = new Map<number, PendingCall>();
  private statusListeners = new Set<StatusListener>();
  private status: RuntimeStatus = { stage: 'idle', message: 'Python loads when you click Run' };

  subscribe(listener: StatusListener): () => void {
    this.statusListeners.add(listener);
    listener(this.status);
    return () => this.statusListeners.delete(listener);
  }

  private setStatus(next: RuntimeStatus) {
    this.status = next;
    for (const l of this.statusListeners) l(next);
  }

  private getWorker(): Worker {
    if (!this.worker) {
      const worker = new Worker(new URL('../workers/pyodide.worker.ts', import.meta.url), {
        type: 'module',
      });
      worker.onmessage = (event) => this.handleMessage(event.data);
      worker.onerror = (err) => {
        const msg = err.message || 'Python worker crashed unexpectedly.';
        this.setStatus({ stage: 'error', message: 'Runtime error' });
        for (const [, p] of this.pending) {
          window.clearTimeout(p.timer);
          p.resolve({
            ok: false,
            stdout: '',
            stderr: msg,
            statusCode: 0,
            contentType: 'text/plain',
            body: '',
            path: p.path,
            method: p.method,
            checks: [],
            error: {
              errorType: 'WorkerError',
              plainExplanation:
                'The browser Python environment failed to load. Check your internet connection for the first-time Pyodide download, then press Run again.',
              originalMessage: msg,
              traceback: msg,
            },
          });
        }
        this.pending.clear();
        this.resetWorker();
      };
      this.worker = worker;
    }
    return this.worker;
  }

  private resetWorker() {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
  }

  private handleMessage(data: {
    id: number;
    type: 'status' | 'result' | 'error';
    stage?: RuntimeStage;
    message?: string;
    payload?: {
      ok: boolean;
      stdout: string;
      stderr: string;
      statusCode: number;
      contentType: string;
      body: string;
      path: string;
      method: string;
      checks: Array<{ id: string; label: string; passed: boolean; detail?: string }>;
      traceback?: string;
    };
  }) {
    if (data.type === 'status') {
      const stage = data.stage ?? 'running';
      this.setStatus({
        stage,
        message: data.message ?? 'Working…',
      });
      // Only enforce the 10-second execution timeout while user code is actually running,
      // not during the one-time Pyodide/Flask download on slow mobile connections.
      const call = this.pending.get(data.id);
      if (call) {
        window.clearTimeout(call.timer);
        if (stage === 'running') {
          call.timer = this.createExecutionTimer(data.id, call.path, call.method);
        }
      }
      return;
    }

    const call = this.pending.get(data.id);
    if (!call) return;
    window.clearTimeout(call.timer);
    this.pending.delete(data.id);
    this.timeoutResolvers.delete(data.id);

    if (data.type === 'error') {
      const msg = data.message ?? 'Unexpected error loading Python runtime.';
      this.setStatus({ stage: 'error', message: 'Load failed' });
      call.resolve({
        ok: false,
        stdout: '',
        stderr: msg,
        statusCode: 0,
        contentType: 'text/plain',
        body: '',
        path: call.path,
        method: call.method,
        checks: [],
        error: {
          errorType: 'LoadError',
          plainExplanation:
            'Could not download or start Pyodide/Flask. Make sure you are online for the first run, then retry.',
          originalMessage: msg,
          traceback: msg,
        },
      });
      return;
    }

    const payload = data.payload!;
    this.setStatus({ stage: 'ready', message: 'Python ready' });
    call.resolve({
      ok: payload.ok,
      stdout: payload.stdout,
      stderr: payload.stderr,
      statusCode: payload.statusCode,
      contentType: payload.contentType,
      body: payload.body,
      path: payload.path,
      method: payload.method,
      checks: payload.checks ?? [],
      error: payload.traceback ? explainPythonTraceback(payload.traceback) : undefined,
    });
  }

  private createExecutionTimer(id: number, path: string, method: string): number {
    return window.setTimeout(() => {
      // Hard-stop infinite loops by terminating and restarting the worker
      this.pending.delete(id);
      this.resetWorker();
      this.setStatus({ stage: 'error', message: 'Stopped (10s timeout)' });
      const resolver = this.timeoutResolvers.get(id);
      this.timeoutResolvers.delete(id);
      resolver?.({
        ok: false,
        timedOut: true,
        stdout: '',
        stderr: '',
        statusCode: 0,
        contentType: 'text/plain',
        body: '',
        path,
        method,
        checks: [],
        error: {
          errorType: 'TimeoutError',
          plainExplanation:
            'Your code took longer than 10 seconds, so FlaskPath stopped it safely to keep your phone from freezing. Check for an infinite `while` loop.',
          originalMessage: 'Execution exceeded the 10-second limit.',
          traceback: 'TimeoutError: Execution exceeded 10 seconds and the worker was restarted.',
        },
      });
    }, TIMEOUT_MS);
  }

  private timeoutResolvers = new Map<number, (value: RunResult) => void>();

  private dispatch(message: Record<string, unknown>, path: string, method: string): Promise<RunResult> {
    const worker = this.getWorker();
    const id = this.nextId++;

    return new Promise<RunResult>((resolve) => {
      this.timeoutResolvers.set(id, resolve);
      // Generous initial timer covers cold start; replaced with 10s execution timer once stage='running'.
      const timer = window.setTimeout(() => {
        this.pending.delete(id);
        this.timeoutResolvers.delete(id);
        this.resetWorker();
        this.setStatus({ stage: 'error', message: 'Load timed out' });
        resolve({
          ok: false,
          timedOut: true,
          stdout: '',
          stderr: '',
          statusCode: 0,
          contentType: 'text/plain',
          body: '',
          path,
          method,
          checks: [],
          error: {
            errorType: 'TimeoutError',
            plainExplanation:
              'Downloading Python took too long. Check your connection and tap Run again (lessons stay readable offline).',
            originalMessage: 'Runtime initialization timed out after 90 seconds.',
            traceback: 'TimeoutError: Worker initialization exceeded 90 seconds.',
          },
        });
      }, 90_000);

      this.pending.set(id, { resolve, timer, path, method });
      worker.postMessage({ id, ...message });
    });
  }

  run(opts: {
    code: string;
    mode: TicketMode;
    path?: string;
    method?: string;
    extraFiles?: Record<string, string>;
    checkScript?: string;
    resetCookies?: boolean;
  }): Promise<RunResult> {
    const path = opts.path ?? '/';
    const method = (opts.method ?? 'GET').toUpperCase();
    return this.dispatch(
      {
        type: 'run',
        code: opts.code,
        mode: opts.mode,
        path,
        method,
        extraFiles: opts.extraFiles,
        checkScript: opts.checkScript,
        resetCookies: opts.resetCookies,
      },
      path,
      method,
    );
  }

  sendRequest(opts: {
    path: string;
    method?: string;
    form?: Record<string, string>;
    jsonBody?: string;
  }): Promise<RunResult> {
    const method = (opts.method ?? 'GET').toUpperCase();
    return this.dispatch(
      {
        type: 'request',
        path: opts.path,
        method,
        form: opts.form,
        jsonBody: opts.jsonBody,
      },
      opts.path,
      method,
    );
  }

  stopAndRestart(): void {
    for (const [, p] of this.pending) {
      window.clearTimeout(p.timer);
      p.resolve({
        ok: false,
        timedOut: true,
        stdout: '',
        stderr: '',
        statusCode: 0,
        contentType: 'text/plain',
        body: '',
        path: p.path,
        method: p.method,
        checks: [],
        error: {
          errorType: 'Stopped',
          plainExplanation: 'Execution was stopped and the Python worker was restarted.',
          originalMessage: 'Stopped by user.',
          traceback: 'Stopped by user.',
        },
      });
    }
    this.pending.clear();
    this.timeoutResolvers.clear();
    this.resetWorker();
    this.setStatus({ stage: 'idle', message: 'Worker restarted' });
  }
}

export const pythonRunner = new PythonRunner();
