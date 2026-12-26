import { ArrowRight, CheckCircle2, Code2, FileCheck2, HelpCircle, Play } from 'lucide-react';
import { ALL_TICKET_STUBS, UNITS } from '../content/units';
import { isTicketImplemented } from '../content';
import type { AppState } from '../types/curriculum';

interface HomePageProps {
  state: AppState;
}

export function HomePage({ state }: HomePageProps) {
  const totalTickets = ALL_TICKET_STUBS.length;
  const completedCount = ALL_TICKET_STUBS.filter((t) => state.tickets[t.id]?.completed).length;

  const targetTicket =
    ALL_TICKET_STUBS.find((t) => t.id === state.lastTicketId && isTicketImplemented(t.id)) ??
    ALL_TICKET_STUBS.find((t) => isTicketImplemented(t.id)) ??
    ALL_TICKET_STUBS[0];

  const targetUnit = UNITS.find((u) => u.id === targetTicket.unitId);
  const isResuming = Boolean(state.tickets[targetTicket.id]?.code);

  return (
    <main id="main-content" className="page-container">
      <section className="home-hero">
        <h1>Build a college notice board, one step at a time.</h1>
        <p className="home-subtitle">
          Start with simple HTML, CSS, JavaScript, and Python basics in Unit I — then move into Flask, SQLite, security, and deployment. Nothing to install, and your progress stays saved here.
        </p>

        <div className="notice-card continue-card">
          <div className="continue-meta">
            <span className="section-label">
              {isResuming ? 'Continue where you left off' : 'Start here'} · {targetUnit?.roman} · Ticket {targetTicket.order}
            </span>
            <h2 style={{ fontSize: 'var(--text-xl)' }}>{targetTicket.title}</h2>
            <p className="muted" style={{ fontSize: 'var(--text-sm)' }}>
              {completedCount === 0
                ? 'Python only downloads when you press Run. Lessons load fast even on slow data.'
                : `${completedCount} of ${totalTickets} tickets completed`}
            </p>
          </div>
          <a href={`#/ticket/${targetTicket.id}`} className="btn btn-primary" style={{ minHeight: '48px' }}>
            <Play size={18} aria-hidden="true" />
            <span>{isResuming ? 'Continue' : 'Open ticket'}</span>
            <ArrowRight size={18} aria-hidden="true" />
          </a>
        </div>
      </section>

      <div className="section-heading-row">
        <h2>Your path</h2>
        <span className="muted" style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}>
          {completedCount} / {totalTickets} done
        </span>
      </div>

      <section className="unit-grid" aria-label="Course units">
        {UNITS.map((unit) => {
          const done = unit.tickets.filter((t) => state.tickets[t.id]?.completed).length;
          const liveCount = unit.tickets.filter((t) => isTicketImplemented(t.id)).length;
          const pct = Math.round((done / unit.tickets.length) * 100);

          return (
            <a key={unit.id} href={`#/unit/${unit.id}`} className="notice-card-link">
              <article className="notice-card notice-card--pinned">
                <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                  <span className="section-label">{unit.roman}</span>
                  {done === unit.tickets.length ? (
                    <span className="badge badge--ok">
                      <CheckCircle2 size={13} aria-hidden="true" /> Done
                    </span>
                  ) : liveCount > 0 ? (
                    <span className="badge badge--accent">{liveCount} live</span>
                  ) : (
                    <span className="badge">{unit.hours} hrs</span>
                  )}
                </div>

                <h3 className="unit-card-title">{unit.title}</h3>
                <p className="unit-card-desc">{unit.description}</p>

                <div className="unit-card-footer">
                  <div
                    className="progress-track"
                    role="progressbar"
                    aria-valuenow={done}
                    aria-valuemin={0}
                    aria-valuemax={unit.tickets.length}
                    aria-label={`${unit.roman} progress`}
                  >
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="progress-meta">
                    <span>
                      {done} / {unit.tickets.length} tickets
                    </span>
                    <span>{unit.hours} teaching hrs</span>
                  </div>
                </div>
              </article>
            </a>
          );
        })}
      </section>

      <nav className="quick-links-row" aria-label="Quick tools">
        <a href="#/playground" className="quick-link-tile">
          <Code2 size={20} style={{ color: 'var(--accent)' }} aria-hidden="true" />
          <span>Playground</span>
        </a>
        <a href="#/progress" className="quick-link-tile">
          <FileCheck2 size={20} style={{ color: 'var(--accent)' }} aria-hidden="true" />
          <span>Progress</span>
        </a>
        <a href="#/help" className="quick-link-tile">
          <HelpCircle size={20} style={{ color: 'var(--accent)' }} aria-hidden="true" />
          <span>Help</span>
        </a>
      </nav>
    </main>
  );
}
