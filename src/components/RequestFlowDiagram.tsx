import { useEffect, useState } from 'react';
import { ArrowRight, Pause, Play, RotateCcw } from 'lucide-react';
import type { FlowDiagramSpec } from '../types/curriculum';

interface RequestFlowDiagramProps {
  spec: FlowDiagramSpec;
}

export function RequestFlowDiagram({ spec }: RequestFlowDiagramProps) {
  const nodes = spec.includeDatabase
    ? ['Browser', 'Route', 'Function', 'Database', 'Template', 'Browser']
    : ['Browser', 'Route', 'Function', 'Template', 'Browser'];

  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setPlaying(false);
      return;
    }
    const id = window.setInterval(() => {
      setStep((prev) => {
        if (prev >= nodes.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1150);
    return () => window.clearInterval(id);
  }, [playing, nodes.length]);

  const caption = spec.captions[step] ?? spec.captions[spec.captions.length - 1] ?? '';

  return (
    <div className="flow-diagram" aria-label="Request lifecycle diagram">
      <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
        <span className="section-label">How a request travels</span>
        <div className="row-wrap" style={{ gap: '4px' }}>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => {
              if (!playing && step >= nodes.length - 1) setStep(0);
              setPlaying((p) => !p);
            }}
            aria-label={playing ? 'Pause request animation' : 'Play request animation'}
          >
            {playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
            <span>{playing ? 'Pause' : 'Animate'}</span>
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={() => {
              setPlaying(false);
              setStep(0);
            }}
            aria-label="Restart animation"
            title="Restart"
          >
            <RotateCcw size={15} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="flow-steps" role="list">
        {nodes.map((label, idx) => (
          <span key={`${label}-${idx}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <button
              type="button"
              role="listitem"
              className={`flow-node ${idx === step ? 'is-active' : ''}`}
              onClick={() => {
                setPlaying(false);
                setStep(idx);
              }}
              aria-current={idx === step ? 'step' : undefined}
            >
              {label}
            </button>
            {idx < nodes.length - 1 && (
              <ArrowRight size={14} className="flow-arrow" aria-hidden="true" />
            )}
          </span>
        ))}
      </div>

      <p className="flow-caption" aria-live="polite">
        {caption}
      </p>
    </div>
  );
}
