import { AlertTriangle } from 'lucide-react';
import type { FriendlyError } from '../types/curriculum';
import { RichText } from './RichText';

interface ErrorCardProps {
  error: FriendlyError;
  onGoToLine?: () => void;
}

export function ErrorCard({ error, onGoToLine }: ErrorCardProps) {
  return (
    <section className="error-card" role="alert">
      <h2>
        <AlertTriangle size={20} aria-hidden="true" />
        <span>
          {error.errorType}
          {error.line ? ` on line ${error.line}` : ''}
        </span>
      </h2>
      <p>
        <RichText text={error.plainExplanation} />
      </p>
      {onGoToLine && error.line && (
        <button type="button" className="btn" onClick={onGoToLine}>
          Go to line {error.line}
        </button>
      )}
      <div className="error-original">
        <span>Python said</span>
        <pre>{error.originalMessage}</pre>
      </div>
    </section>
  );
}
