import { useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, XCircle } from 'lucide-react';
import { ChoiceQuestion } from '../components/ChoiceQuestion';
import { RichText } from '../components/RichText';
import { getTicketContent } from '../content';
import { UNITS, getUnitById } from '../content/units';
import type { AppState, TicketContent, UnitId } from '../types/curriculum';

interface RevisePageProps {
  unitId: string;
  state: AppState;
  onQuizDone: (unitId: UnitId, score: number) => void;
}

export function RevisePage({ unitId, state, onQuizDone }: RevisePageProps) {
  const unit = getUnitById(unitId);
  const [view, setView] = useState<'notes' | 'quiz'>('notes');

  if (!unit) {
    return (
      <main id="main-content" className="page" tabIndex={-1}>
        <h1>That unit does not exist</h1>
        <p className="lede">Choose one of the four units to revise.</p>
        <div className="row">
          {UNITS.map((u) => (
            <a key={u.id} href={`#/revise/${u.id}`} className="btn">
              {u.roman}
            </a>
          ))}
        </div>
      </main>
    );
  }

  const tickets = unit.tickets
    .map((stub) => {
      const content = getTicketContent(stub.id);
      // Use the board's title, so the same ticket has the same name everywhere.
      return content && { ...content, title: stub.title };
    })
    .filter((t): t is TicketContent => Boolean(t));

  return (
    <main id="main-content" className="page page--reading" tabIndex={-1}>
      <a href={`#/unit/${unit.id}`} className="back-link">
        <ArrowLeft size={17} aria-hidden="true" /> {unit.roman}
      </a>
      <header className="page-head">
        <h1>Revise {unit.roman}</h1>
        <p className="lede">{unit.title}</p>
      </header>

      <div className="tabs" role="group" aria-label="Revision mode">
        <button type="button" aria-pressed={view === 'notes'} onClick={() => setView('notes')}>
          Notes and questions
        </button>
        <button type="button" aria-pressed={view === 'quiz'} onClick={() => setView('quiz')}>
          Quiz
        </button>
      </div>

      {view === 'notes' ? (
        <NotesView tickets={tickets} onStartQuiz={() => setView('quiz')} />
      ) : (
        <QuizView
          key={unit.id}
          tickets={tickets}
          best={state.quizBest[unit.id]}
          onDone={(score) => onQuizDone(unit.id, score)}
        />
      )}
    </main>
  );
}

function NotesView({ tickets, onStartQuiz }: { tickets: TicketContent[]; onStartQuiz: () => void }) {
  return (
    <>
      <p className="muted">Answer each question in your own words first, then open the answer guide.</p>
      <ol className="exam-notes">
        {tickets.map((t) => (
          <li key={t.id}>
            <h2>{t.title}</h2>
            <p>
              <RichText text={t.examNote.definition} />
            </p>
            <details className="reveal">
              <summary>
                <span>
                  <RichText text={t.examNote.likelyQuestion} />
                </span>
              </summary>
              <p>
                <RichText text={t.examNote.modelAnswer} />
              </p>
            </details>
            <a href={`#/ticket/${t.id}`}>Open the ticket</a>
          </li>
        ))}
      </ol>
      <button type="button" className="btn btn-primary" onClick={onStartQuiz}>
        Take the quiz
      </button>
    </>
  );
}

function QuizView({
  tickets,
  best,
  onDone,
}: {
  tickets: TicketContent[];
  best?: number;
  onDone: (score: number) => void;
}) {
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<number | undefined>();
  const [checked, setChecked] = useState(false);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const topRef = useRef<HTMLHeadingElement | null>(null);

  const finished = index >= tickets.length;
  const score = answers.filter(Boolean).length;

  const next = () => {
    if (index === tickets.length - 1) onDone(score);
    setIndex(index + 1);
    setChoice(undefined);
    setChecked(false);
    // The button that was pressed is gone, so move focus to the new question.
    window.requestAnimationFrame(() => topRef.current?.focus());
  };

  if (finished) {
    const missed = tickets.filter((_, i) => !answers[i]);
    return (
      <section className="quiz">
        <h2 ref={topRef} tabIndex={-1} className="quiz-score">
          {score} of {tickets.length} correct
        </h2>
        {missed.length === 0 ? (
          <p>Every answer was right. This unit is ready for the exam.</p>
        ) : (
          <>
            <p>Go back over these topics, then try again:</p>
            <ul className="plain-list">
              {missed.map((t) => (
                <li key={t.id}>
                  <a href={`#/ticket/${t.id}`}>{t.title}</a>
                </li>
              ))}
            </ul>
          </>
        )}
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setIndex(0);
            setAnswers([]);
          }}
        >
          Try again
        </button>
      </section>
    );
  }

  const ticket = tickets[index];

  return (
    <section className="quiz">
      <div className="section-head">
        <h2 ref={topRef} tabIndex={-1}>
          Question {index + 1} of {tickets.length}
        </h2>
        {best !== undefined && (
          <p className="muted">
            Best score {best} of {tickets.length}
          </p>
        )}
      </div>
      <ol className="quiz-track" aria-label="Answers so far">
        {tickets.map((t, i) => (
          <li key={t.id} className={i === index ? 'is-now' : ''}>
            {answers[i] === undefined ? (
              <span className="sr-only">Question {i + 1} not answered</span>
            ) : answers[i] ? (
              <CheckCircle2 size={18} aria-label={`Question ${i + 1} correct`} />
            ) : (
              <XCircle size={18} aria-label={`Question ${i + 1} wrong`} />
            )}
          </li>
        ))}
      </ol>
      <ChoiceQuestion
        key={ticket.id}
        question={ticket.predict}
        choice={choice}
        checked={checked}
        locked
        onChoose={setChoice}
        onCheck={() => {
          setChecked(true);
          setAnswers([...answers, choice === ticket.predict.correctIndex]);
        }}
      />
      {checked && (
        <button type="button" className="btn btn-primary" onClick={next}>
          {index === tickets.length - 1 ? 'See your score' : 'Next question'}
        </button>
      )}
    </section>
  );
}
