import { ArrowLeft, Bug } from 'lucide-react';
import { StatusMark } from '../components/StatusMark';
import { getTicketContent } from '../content';
import { UNITS, getUnitById } from '../content/units';
import { countPassed, ticketStatus } from '../lib/progress';
import type { AppState } from '../types/curriculum';

function plain(text: string): string {
  return text.replace(/\*\*|`/g, '').replace(/^Bug Clinic!\s*/, '');
}

export function UnitPage({ unitId, state }: { unitId: string; state: AppState }) {
  const unit = getUnitById(unitId);

  if (!unit) {
    return (
      <main id="main-content" className="page" tabIndex={-1}>
        <h1>That unit does not exist</h1>
        <p className="lede">The course has four units. Pick one from your board.</p>
        <a href="#/" className="btn btn-primary">
          Go to your board
        </a>
      </main>
    );
  }

  const done = countPassed(state, unit.tickets);
  const next = unit.tickets.find((t) => ticketStatus(state, t.id) !== 'passed');
  const index = UNITS.findIndex((u) => u.id === unit.id);
  const prevUnit = UNITS[index - 1];
  const nextUnit = UNITS[index + 1];

  return (
    <main id="main-content" className="page" tabIndex={-1}>
      <a href="#/" className="back-link">
        <ArrowLeft size={17} aria-hidden="true" /> Your board
      </a>

      <header className="page-head">
        <h1>
          {unit.roman}: {unit.shortTitle}
        </h1>
        <p className="lede">{unit.description}</p>
      </header>

      <div className="unit-layout">
        <section aria-labelledby="tickets-title">
          <div className="section-head">
            <h2 id="tickets-title">Tickets</h2>
            <p className="muted">
              {done} of {unit.tickets.length} passed
            </p>
          </div>

          <ol className="ticket-list">
            {unit.tickets.map((ticket) => {
              const status = ticketStatus(state, ticket.id);
              const request = getTicketContent(ticket.id)?.request;
              return (
                <li key={ticket.id}>
                  <a href={`#/ticket/${ticket.id}`} className={ticket.id === next?.id ? 'is-next' : ''}>
                    <span className="ticket-num">{ticket.order}</span>
                    <span className="ticket-main">
                      <span className="ticket-title">{ticket.title}</span>
                      {request && <span className="ticket-request">{plain(request)}</span>}
                    </span>
                    <span className="ticket-side">
                      <StatusMark status={status} />
                      {ticket.isBugClinic && (
                        <span className="ticket-bug">
                          <Bug size={15} aria-hidden="true" /> Bug clinic
                        </span>
                      )}
                    </span>
                  </a>
                </li>
              );
            })}
          </ol>
        </section>

        <aside className="unit-aside">
          <h2>What you will be able to do</h2>
          <ul className="plain-list">
            {unit.outcomes.map((outcome) => (
              <li key={outcome}>{outcome}</li>
            ))}
          </ul>
          <p className="muted">
            Syllabus title: {unit.title}, {unit.hours} teaching hours.
          </p>
          <div className="stack">
            <a href={`#/revise/${unit.id}`} className="btn">
              Exam notes and quiz
            </a>
            {unit.compareLink && (
              <a href={`#/compare/${unit.compareLink.slug}`} className="btn">
                {unit.compareLink.label}
              </a>
            )}
          </div>
        </aside>
      </div>

      <nav className="pager" aria-label="Other units">
        {prevUnit && (
          <a href={`#/unit/${prevUnit.id}`}>
            <span>Previous unit</span>
            {prevUnit.roman}: {prevUnit.shortTitle}
          </a>
        )}
        {nextUnit && (
          <a href={`#/unit/${nextUnit.id}`} className="pager-next">
            <span>Next unit</span>
            {nextUnit.roman}: {nextUnit.shortTitle}
          </a>
        )}
      </nav>
    </main>
  );
}
