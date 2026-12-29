import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { CodeLanguage } from '../types/curriculum';
import { CodeSample } from './CodeSample';
import { Dialog } from './Dialog';
import { RichText } from './RichText';

interface HelpDrawerProps {
  open: boolean;
  hints: [string, string, string];
  solutionCode: string;
  language: CodeLanguage;
  hintsUnlocked: number;
  solutionViewed: boolean;
  onUnlockHint: (count: number) => void;
  onViewSolution: () => void;
  onUseSolution: () => void;
  onClose: () => void;
}

export function HelpDrawer({
  open,
  hints,
  solutionCode,
  language,
  hintsUnlocked,
  solutionViewed,
  onUnlockHint,
  onViewSolution,
  onUseSolution,
  onClose,
}: HelpDrawerProps) {
  const [confirmApply, setConfirmApply] = useState(false);

  useEffect(() => {
    if (!open) setConfirmApply(false);
  }, [open]);

  const shown = hints.slice(0, hintsUnlocked);
  const allShown = hintsUnlocked >= hints.length;

  return (
    <Dialog open={open} onClose={onClose} label="Hints and solution" className="drawer">
      <div className="drawer-head">
        <h2>Hints</h2>
        <button type="button" className="btn btn-quiet btn-icon" onClick={onClose} aria-label="Close hints">
          <X size={22} aria-hidden="true" />
        </button>
      </div>

      <div className="drawer-body">
        <p className="muted">
          {allShown
            ? 'You have seen all three hints. Try once more before you open the solution.'
            : 'Hints open one at a time. Run your code after each one before you open the next.'}
        </p>

        {shown.length > 0 && (
          <ol className="hint-list" aria-live="polite">
            {shown.map((hint, i) => (
              <li key={i}>
                <RichText text={hint} />
              </li>
            ))}
          </ol>
        )}

        {!allShown && (
          <button type="button" className="btn btn-primary" onClick={() => onUnlockHint(hintsUnlocked + 1)}>
            Show hint {hintsUnlocked + 1} of {hints.length}
          </button>
        )}

        {allShown && !solutionViewed && (
          <button type="button" className="btn" onClick={onViewSolution}>
            Show solution
          </button>
        )}

        {allShown && solutionViewed && (
          <section className="solution">
            <h3>Solution</h3>
            <CodeSample code={solutionCode} language={language} />
            {!confirmApply ? (
              <button type="button" className="btn" onClick={() => setConfirmApply(true)}>
                Copy solution into the editor
              </button>
            ) : (
              <div className="confirm-bar" role="alert">
                <span>This replaces the code you have written.</span>
                <div className="row">
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => {
                      onUseSolution();
                      onClose();
                    }}
                  >
                    Replace my code
                  </button>
                  <button type="button" className="btn" onClick={() => setConfirmApply(false)}>
                    Keep my code
                  </button>
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </Dialog>
  );
}
