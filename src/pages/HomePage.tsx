import { useEffect, useState } from 'react';
import { Bug, Check } from 'lucide-react';
import { RichText } from '../components/RichText';
import { getTicketContent } from '../content';
import { UNITS } from '../content/units';
import {
  STATUS_LABEL,
  TOTAL_TICKETS,
  clearJustPassed,
  countPassed,
  getNextTicket,
  getUnitOf,
  readJustPassed,
  ticketStatus,
} from '../lib/progress';
import type { AppState } from '../types/curriculum';

export function HomePage({ state }: { state: AppState }) {
  const passed = countPassed(state);
  const next = getNextTicket(state);
  const nextUnit = next ? getUnitOf(next) : undefined;
  const nextContent = next ? getTicketContent(next.id) : undefined;
  const resuming = next ? ticketStatus(state, next.id) === 'started' : false;
  const isNewStudent = passed === 0 && !resuming;
  const firstName = state.studentName.trim().split(/\s+/)[0];

  const [justPassed] = useState(readJustPassed);
  useEffect(() => {
    clearJustPassed();
  }, []);

  return (
    <main id="main-content" className="page" tabIndex={-1}>
      <section className="hero">
        <div className="hero-text">
          {isNewStudent ? (
            <>
              <h1>Build a college notice board, one ticket at a time</h1>
              <p>
                Learn HTML, Python, Flask and SQLite by answering real requests in your browser. There is nothing to
                install, and your work stays saved on this device.
              </p>
            </>
          ) : (
            <>
              <h1>
                {!next ? (
                  `All ${TOTAL_TICKETS} notices are up`
                ) : passed === 0 ? (
                  'Your first notice is waiting'
                ) : (
                  <>
                    <span className="nowrap">
                      {passed} {passed === 1 ? 'notice' : 'notices'} up,
                    </span>{' '}
                    <span className="nowrap">{TOTAL_TICKETS - passed} to go</span>
                  </>
                )}
              </h1>
              <p>
                {firstName ? `Welcome back, ${firstName}. ` : 'Welcome back. '}
                {next
                  ? resuming
                    ? 'Your code is saved where you left it.'
                    : 'The next request from the college is ready.'
                  : 'Download your report and show your teacher.'}
              </p>
            </>
          )}
        </div>

        {next && nextUnit ? (
          <article className="notice notice--hero">
            <p className="notice-where">
              {nextUnit.roman}, ticket {next.order} of {nextUnit.tickets.length}
            </p>
            <h2>{next.title}</h2>
            {nextContent && (
              <p className="notice-request">
                <RichText text={nextContent.request.replace(/^Bug Clinic!\s*/, '')} />
              </p>
            )}
            <a href={`#/ticket/${next.id}`} className="btn btn-primary btn-large">
              {resuming ? 'Continue ticket' : isNewStudent ? 'Start the first ticket' : 'Start this ticket'}
            </a>
          </article>
        ) : (
          <article className="notice notice--hero">
            <h2>Your board is full</h2>
            <p className="notice-request">Every ticket has passed. Your report lists each one with its date.</p>
            <a href="#/progress" className="btn btn-primary btn-large">
              Get your report
            </a>
          </article>
        )}
      </section>

      <section className="board" aria-labelledby="board-title">
        <div className="board-head">
          <h2 id="board-title">Your board</h2>
          <p>
            {passed === 0
              ? 'Each ticket you pass pins a notice here.'
              : `${passed} of ${TOTAL_TICKETS} notices pinned`}
          </p>
        </div>

        {UNITS.map((unit) => {
          const done = countPassed(state, unit.tickets);
          return (
            <div key={unit.id} className="board-row">
              <div className="board-unit">
                <h3>
                  <a href={`#/unit/${unit.id}`}>
                    <span>{unit.roman}</span>
                    {unit.shortTitle}
                  </a>
                </h3>
                <p>
                  {done} of {unit.tickets.length} passed
                </p>
              </div>
              <ol className="slips">
                {unit.tickets.map((ticket) => {
                  const status = ticketStatus(state, ticket.id);
                  const isNext = ticket.id === next?.id;
                  const classes = [
                    'slip',
                    `slip--${status}`,
                    isNext ? 'slip--next' : '',
                    ticket.id === justPassed ? 'slip--pinning' : '',
                  ];
                  return (
                    <li key={ticket.id}>
                      <a
                        href={`#/ticket/${ticket.id}`}
                        className={classes.join(' ')}
                        title={ticket.title}
                        aria-label={`Ticket ${ticket.order}: ${ticket.title}. ${isNext ? 'Up next' : STATUS_LABEL[status]}${ticket.isBugClinic ? ', bug clinic' : ''}`}
                      >
                        <span className="slip-num">
                          {ticket.order}
                          {status === 'passed' ? (
                            <Check size={16} strokeWidth={3} aria-hidden="true" />
                          ) : ticket.isBugClinic ? (
                            <Bug size={15} aria-hidden="true" />
                          ) : null}
                        </span>
                        <span className="slip-title">{ticket.title}</span>
                      </a>
                    </li>
                  );
                })}
              </ol>
            </div>
          );
        })}
      </section>

      <section className="revise-strip" aria-labelledby="revise-title">
        <div>
          <h2 id="revise-title">Revise for the exam</h2>
          <p className="muted">Short notes, likely questions and an eight-question quiz for each unit.</p>
        </div>
        <ul>
          {UNITS.map((unit) => {
            const best = state.quizBest[unit.id];
            return (
              <li key={unit.id}>
                <a href={`#/revise/${unit.id}`}>
                  <strong>{unit.roman}</strong>
                  <span>
                    {best === undefined ? unit.shortTitle : `Best score ${best} of ${unit.tickets.length}`}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
        <p className="muted">
          Syllabus reading: <a href="#/compare/django">Django vs Flask</a> and{' '}
          <a href="#/compare/mysql">MySQL vs SQLite</a>
        </p>
      </section>
    </main>
  );
}
