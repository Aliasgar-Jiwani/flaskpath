import { useEffect, useState } from 'react';
import { Eye, Lightbulb, Lock, X } from 'lucide-react';

interface HelpDrawerProps {
  open: boolean;
  hints: [string, string, string];
  solutionCode: string;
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

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="drawer-backdrop" role="presentation" onClick={onClose}>
      <aside
        className="drawer-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Hints and solution"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-header">
          <div className="row-wrap">
            <Lightbulb size={20} style={{ color: 'var(--accent)' }} aria-hidden="true" />
            <h2 style={{ fontSize: 'var(--text-lg)' }}>Help & Hints</h2>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={onClose}
            aria-label="Close help drawer"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="drawer-content">
          <p className="muted" style={{ fontSize: 'var(--text-sm)' }}>
            Open hints one at a time. Try running your code after each hint before opening the next one.
          </p>

          {hints.map((hintText, index) => {
            const num = index + 1;
            const isUnlocked = hintsUnlocked >= num;
            const canUnlock = hintsUnlocked === index;

            return (
              <div key={num} className="hint-card">
                <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                  <strong>Hint {num} of 3</strong>
                  {isUnlocked ? (
                    <span className="badge badge--warn">Shown</span>
                  ) : (
                    <span className="badge">
                      <Lock size={12} aria-hidden="true" /> Locked
                    </span>
                  )}
                </div>

                {isUnlocked ? (
                  <p style={{ fontSize: 'var(--text-sm)' }}>{hintText}</p>
                ) : (
                  <button
                    type="button"
                    className="btn"
                    disabled={!canUnlock}
                    onClick={() => onUnlockHint(num)}
                  >
                    {canUnlock ? `Reveal Hint ${num}` : `Open Hint ${num - 1} first`}
                  </button>
                )}
              </div>
            );
          })}

          <div className="hint-card" style={{ borderColor: 'var(--border-ui)' }}>
            <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
              <strong>Solution</strong>
              {solutionViewed && <span className="badge badge--accent">Viewed</span>}
            </div>

            {hintsUnlocked < 3 ? (
              <p className="muted" style={{ fontSize: 'var(--text-sm)' }}>
                Reveal all 3 hints first to unlock the solution.
              </p>
            ) : !solutionViewed ? (
              <button type="button" className="btn btn-primary" onClick={onViewSolution}>
                <Eye size={16} aria-hidden="true" />
                <span>Show solution</span>
              </button>
            ) : (
              <div className="stack-sm">
                <pre className="code-sample">{solutionCode}</pre>
                {!confirmApply ? (
                  <button type="button" className="btn" onClick={() => setConfirmApply(true)}>
                    Replace editor code with solution
                  </button>
                ) : (
                  <div className="reset-confirm-bar" style={{ borderRadius: 'var(--radius-sm)' }}>
                    <span>Replace your current code?</span>
                    <div className="row-wrap">
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => {
                          onUseSolution();
                          setConfirmApply(false);
                          onClose();
                        }}
                      >
                        Yes, replace
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => setConfirmApply(false)}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
