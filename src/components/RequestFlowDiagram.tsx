import { useEffect, useState } from 'react';
import {
  AppWindow,
  BookOpenCheck,
  Braces,
  ChevronLeft,
  ChevronRight,
  Database,
  FileCode2,
  Laptop,
  Pause,
  Play,
  Reply,
  Ruler,
  Send,
  Server,
  Signpost,
  Smartphone,
  User,
  type LucideIcon,
} from 'lucide-react';
import type { FlowDiagramSpec } from '../types/curriculum';
import { RichText } from './RichText';

const ICONS: Record<string, LucideIcon> = {
  Browser: AppWindow,
  Route: Signpost,
  Function: Braces,
  Database,
  Template: FileCode2,
  You: User,
  Request: Send,
  Server,
  Response: Reply,
  Page: AppWindow,
  Viewport: Ruler,
  Phone: Smartphone,
  Laptop,
  Reader: BookOpenCheck,
};

const STEP_MS = 2200;

export function RequestFlowDiagram({ spec }: { spec: FlowDiagramSpec }) {
  const nodes =
    spec.nodes ??
    (spec.includeDatabase
      ? ['Browser', 'Route', 'Function', 'Database', 'Template', 'Browser']
      : ['Browser', 'Route', 'Function', 'Template', 'Browser']);
  const last = nodes.length - 1;

  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    if (step >= last) {
      setPlaying(false);
      return;
    }
    const id = window.setTimeout(() => setStep((s) => Math.min(s + 1, last)), STEP_MS);
    return () => window.clearTimeout(id);
  }, [playing, step, last]);

  const goTo = (next: number) => {
    setPlaying(false);
    setStep(Math.max(0, Math.min(next, last)));
  };

  const caption = (spec.captions[step] ?? '').replace(/^\d+\.\s*/, '');

  return (
    <figure className="flow" aria-label="How a request travels">
      <ol
        className="flow-track"
        style={{ '--n': nodes.length, '--at': step } as React.CSSProperties}
      >
        {nodes.map((label, i) => {
          const Icon = ICONS[label] ?? AppWindow;
          return (
            <li key={`${label}-${i}`}>
              <button
                type="button"
                className={`flow-stop ${i === step ? 'is-here' : i < step ? 'is-past' : ''}`}
                aria-current={i === step ? 'step' : undefined}
                onClick={() => goTo(i)}
              >
                <span className="flow-dot">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <span className="flow-name">{label}</span>
              </button>
            </li>
          );
        })}
      </ol>

      <figcaption>
        <p aria-live="polite">
          <RichText text={caption} />
        </p>
        <div className="flow-controls">
          <button
            type="button"
            className="btn btn-quiet btn-icon"
            onClick={() => goTo(step - 1)}
            disabled={step === 0}
            aria-label="Previous step"
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <span className="flow-count">
            Step {step + 1} of {nodes.length}
          </span>
          <button
            type="button"
            className="btn btn-quiet btn-icon"
            onClick={() => goTo(step + 1)}
            disabled={step === last}
            aria-label="Next step"
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="btn btn-quiet"
            onClick={() => {
              if (!playing && step >= last) setStep(0);
              setPlaying((p) => !p);
            }}
          >
            {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
            <span>{playing ? 'Pause' : 'Play'}</span>
          </button>
        </div>
      </figcaption>
    </figure>
  );
}
