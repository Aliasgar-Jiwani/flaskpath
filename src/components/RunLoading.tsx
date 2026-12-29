import { Check, Loader2, Square } from 'lucide-react';
import type { RuntimeStage } from '../lib/pythonRunner';

const STAGES: Array<{ stage: RuntimeStage; label: string }> = [
  { stage: 'loading-python', label: 'Download Python' },
  { stage: 'loading-flask', label: 'Add Flask' },
  { stage: 'running', label: 'Run your code' },
];

interface RunLoadingProps {
  stage: RuntimeStage;
  needsFlask: boolean;
  onStop: () => void;
}

/** Shows which part of a run is happening, so a slow first download does not look frozen. */
export function RunLoading({ stage, needsFlask, onStop }: RunLoadingProps) {
  const steps = STAGES.filter((s) => needsFlask || s.stage !== 'loading-flask');
  const found = steps.findIndex((s) => s.stage === stage);
  const current = found >= 0 ? found : stage === 'ready' ? steps.length - 1 : 0;
  const downloading = stage === 'loading-python' || stage === 'loading-flask' || stage === 'idle';

  return (
    <section className="run-loading" role="status">
      <ol>
        {steps.map((s, i) => (
          <li key={s.stage} className={i < current ? 'is-done' : i === current ? 'is-now' : ''}>
            {i < current ? (
              <Check size={18} aria-hidden="true" />
            ) : i === current ? (
              <Loader2 size={18} className="spin" aria-hidden="true" />
            ) : (
              <span className="run-loading-dot" aria-hidden="true" />
            )}
            <span>{s.label}</span>
          </li>
        ))}
      </ol>
      {downloading && (
        <p className="muted">
          The first run downloads Python. On slow data this can take a minute, and you can keep reading the lesson.
        </p>
      )}
      <button type="button" className="btn" onClick={onStop}>
        <Square size={15} aria-hidden="true" />
        <span>Stop</span>
      </button>
    </section>
  );
}
