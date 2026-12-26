import { ArrowLeft, BookOpen, Bug, CheckCircle2, ChevronRight, Circle, Clock } from 'lucide-react';
import { getUnitById } from '../content/units';
import { isTicketImplemented } from '../content';
import type { AppState } from '../types/curriculum';

interface UnitPageProps {
  unitId: string;
  state: AppState;
}

export function UnitPage({ unitId, state }: UnitPageProps) {
  const unit = getUnitById(unitId);

  if (!unit) {
    return (
      <main id="main-content" className="page-container">
        <a href="#/" className="back-link">
          <ArrowLeft size={16} aria-hidden="true" /> Back to Home
        </a>
        <div className="notice-card">
          <h1>Unit not found</h1>
          <p className="muted" style={{ marginTop: '8px' }}>
            Check the unit link and return to your learning path.
          </p>
        </div>
      </main>
    );
  }

  const doneCount = unit.tickets.filter((t) => state.tickets[t.id]?.completed).length;

  return (
    <main id="main-content" className="page-container">
      <a href="#/" className="back-link">
        <ArrowLeft size={16} aria-hidden="true" /> All units
      </a>

      <section className="notice-card notice-card--pinned">
        <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
          <span className="section-label">
            {unit.roman} · {unit.hours} teaching hours
          </span>
          <span className="badge">
            {doneCount} / {unit.tickets.length} done
          </span>
        </div>

        <h1 style={{ marginTop: '6px' }}>{unit.title}</h1>
        <p className="muted" style={{ marginTop: '8px' }}>
          {unit.description}
        </p>

        <h2 style={{ fontSize: 'var(--text-base)', marginTop: '16px' }}>Learning outcomes</h2>
        <ul className="outcomes-list">
          {unit.outcomes.map((outcome) => (
            <li key={outcome}>{outcome}</li>
          ))}
        </ul>

        <div className="unit-actions-row">
          <a href={`#/revise/${unit.id}`} className="btn">
            <BookOpen size={16} aria-hidden="true" />
            <span>Exam notes & quiz</span>
          </a>
          {unit.compareLink && (
            <a href={`#/compare/${unit.compareLink.slug}`} className="btn">
              <BookOpen size={16} aria-hidden="true" />
              <span>{unit.compareLink.label}</span>
            </a>
          )}
        </div>
      </section>

      <div className="section-heading-row">
        <h2>Tickets</h2>
        <span className="muted" style={{ fontSize: 'var(--text-sm)' }}>
          Direct links work for sharing
        </span>
      </div>

      <div className="ticket-list" role="list">
        {unit.tickets.map((ticket) => {
          const live = isTicketImplemented(ticket.id);
          const progress = state.tickets[ticket.id];
          const done = Boolean(progress?.completed);
          const started = Boolean(progress?.code && !done);

          return (
            <a
              key={ticket.id}
              href={`#/ticket/${ticket.id}`}
              role="listitem"
              className={`ticket-row ${live ? '' : 'ticket-row--planned'}`}
            >
              <div className="ticket-row-main">
                <span className="ticket-num">{ticket.order}</span>
                <div style={{ minWidth: 0 }}>
                  <div className="ticket-row-title">{ticket.title}</div>
                  <div className="ticket-row-sub">
                    <span>{ticket.id}</span>
                    {ticket.isBugClinic && (
                      <span className="badge badge--warn">
                        <Bug size={12} aria-hidden="true" /> Bug clinic
                      </span>
                    )}
                    {done ? (
                      <span className="badge badge--ok">
                        <CheckCircle2 size={12} aria-hidden="true" /> Completed
                      </span>
                    ) : started ? (
                      <span className="badge badge--accent">
                        <Circle size={10} fill="currentColor" aria-hidden="true" /> In progress
                      </span>
                    ) : live ? (
                      <span className="badge">Ready</span>
                    ) : (
                      <span className="badge">
                        <Clock size={12} aria-hidden="true" /> Next step
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <ChevronRight size={18} style={{ color: 'var(--text-muted)', flexShrink: 0 }} aria-hidden="true" />
            </a>
          );
        })}
      </div>
    </main>
  );
}
