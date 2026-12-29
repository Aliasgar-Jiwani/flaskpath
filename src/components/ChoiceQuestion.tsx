import { useId } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import type { PredictQuestion } from '../types/curriculum';
import { RichText } from './RichText';

interface ChoiceQuestionProps {
  question: PredictQuestion;
  choice?: number;
  checked: boolean;
  onChoose: (index: number) => void;
  onCheck: () => void;
  /** Quizzes accept one answer; the lesson question can be tried again. */
  locked?: boolean;
}

export function ChoiceQuestion({ question, choice, checked, onChoose, onCheck, locked = false }: ChoiceQuestionProps) {
  const name = useId();
  const right = choice === question.correctIndex;

  return (
    <fieldset className="choice">
      <legend>
        <RichText text={question.question} />
      </legend>

      {question.options.map((option, i) => {
        const isAnswer = checked && i === question.correctIndex;
        const isMiss = checked && i === choice && !isAnswer;
        return (
          <label key={option} className={`choice-option ${isAnswer ? 'is-right' : ''} ${isMiss ? 'is-wrong' : ''}`}>
            <input
              type="radio"
              name={name}
              checked={choice === i}
              disabled={locked && checked}
              onChange={() => onChoose(i)}
            />
            <span>
              <RichText text={option} />
            </span>
            {isAnswer && <CheckCircle2 size={19} aria-label="Correct answer" />}
            {isMiss && <XCircle size={19} aria-label="Your answer, not correct" />}
          </label>
        );
      })}

      {!checked && (
        <button type="button" className="btn" disabled={choice === undefined} onClick={onCheck}>
          Check answer
        </button>
      )}

      <div aria-live="polite">
        {checked && (
          <div className={`callout ${right ? 'callout--ok' : 'callout--err'}`}>
            <strong>{right ? 'Correct' : 'Not this one'}</strong>
            <p>
              <RichText text={question.explanation} />
            </p>
          </div>
        )}
      </div>
    </fieldset>
  );
}
