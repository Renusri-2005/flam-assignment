import React, { useState, useCallback, useEffect, useReducer } from 'react';

const KEYS = ['A', 'B', 'C', 'D', 'E'];

function quizReducer(state, action) {
  switch (action.type) {
    case 'ANSWER': {
      if (state.answered) return state; // Prevent double-answer
      const isCorrect = action.selected === state.questions[state.current].answer;
      return {
        ...state,
        answered: true,
        selected: action.selected,
        isCorrect,
        score: isCorrect ? state.score + 1 : state.score,
        wrongAnswers: isCorrect
          ? state.wrongAnswers
          : [
              ...state.wrongAnswers,
              {
                question: state.questions[state.current].question,
                correctAnswer: state.questions[state.current].answer,
                yourAnswer: action.selected,
              },
            ],
      };
    }
    case 'NEXT':
      return {
        ...state,
        current: state.current + 1,
        answered: false,
        selected: null,
        isCorrect: null,
      };
    case 'FINISH':
      return { ...state, finished: true };
    case 'RETRY_WRONG': {
      const wrongQs = state.wrongAnswers.map((wa) =>
        state.questions.find((q) => q.question === wa.question)
      ).filter(Boolean);
      return {
        ...state,
        questions: wrongQs,
        current: 0,
        answered: false,
        selected: null,
        isCorrect: null,
        score: 0,
        wrongAnswers: [],
        finished: false,
      };
    }
    case 'RESTART':
      return initState(action.questions);
    default:
      return state;
  }
}

function initState(questions) {
  return {
    questions,
    current: 0,
    answered: false,
    selected: null,
    isCorrect: null,
    score: 0,
    wrongAnswers: [],
    finished: false,
  };
}

export function QuizMode({ quizQuestions, onRetry }) {
  const [state, dispatch] = useReducer(quizReducer, quizQuestions, initState);

  const { questions, current, answered, selected, isCorrect, score, wrongAnswers, finished } = state;
  const q = questions[current];
  const total = questions.length;
  const isLast = current === total - 1;

  // Keyboard shortcuts: A/B/C/D to pick an option
  useEffect(() => {
    if (finished || answered) return;
    function onKey(e) {
      if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT') return;
      const idx = KEYS.indexOf(e.key.toUpperCase());
      if (idx !== -1 && idx < q.options.length) {
        dispatch({ type: 'ANSWER', selected: q.options[idx] });
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [finished, answered, q]);

  const handleNext = () => {
    if (isLast) {
      dispatch({ type: 'FINISH' });
    } else {
      dispatch({ type: 'NEXT' });
    }
  };

  if (finished) {
    return (
      <ScoreSummary
        score={score}
        total={total}
        wrongAnswers={wrongAnswers}
        onRetryWrong={() => dispatch({ type: 'RETRY_WRONG' })}
        onRestart={() => dispatch({ type: 'RESTART', questions: quizQuestions })}
      />
    );
  }

  const progress = ((current + 1) / total) * 100;
  const scorePercent = total > 0 ? Math.round((score / total) * 100) : 0;

  return (
    <div>
      {/* Progress */}
      <div className="session-meta" role="status" aria-live="polite">
        <div className="session-meta__item">
          <span className="session-meta__value">{current + 1}</span>
          <span className="session-meta__label">Question</span>
        </div>
        <div className="session-meta__divider" aria-hidden="true" />
        <div className="session-meta__item">
          <span className="session-meta__value">{score}</span>
          <span className="session-meta__label">Correct</span>
        </div>
        <div className="session-meta__divider" aria-hidden="true" />
        <div className="session-meta__item">
          <span className="session-meta__value">{total}</span>
          <span className="session-meta__label">Total</span>
        </div>
      </div>

      <div
        className="progress-track"
        role="progressbar"
        aria-valuenow={current + 1}
        aria-valuemax={total}
        aria-label="Quiz progress"
      >
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>

      {/* Question */}
      <div className="quiz-question">
        <p className="quiz-question__label">Question {current + 1} / {total}</p>
        <p className="quiz-question__text">{q.question}</p>
      </div>

      {/* Options */}
      <div className="quiz-options" role="group" aria-label="Answer options">
        {q.options.map((option, idx) => {
          const key = KEYS[idx] ?? String(idx + 1);
          let optClass = 'quiz-option';
          if (answered) {
            optClass += ' revealed';
            if (option === q.answer) optClass += ' correct';
            else if (option === selected && option !== q.answer) optClass += ' incorrect';
          }

          return (
            <button
              key={option}
              className={optClass}
              onClick={() => !answered && dispatch({ type: 'ANSWER', selected: option })}
              disabled={answered}
              aria-pressed={answered && option === selected}
              aria-label={`Option ${key}: ${option}${answered && option === q.answer ? ' — correct answer' : ''}`}
            >
              <span className="quiz-option__key">{key}.</span>
              <span>{option}</span>
              {answered && option === q.answer && (
                <span style={{ marginLeft: 'auto', fontSize: '0.9rem' }} aria-hidden="true">✓</span>
              )}
              {answered && option === selected && option !== q.answer && (
                <span style={{ marginLeft: 'auto', fontSize: '0.9rem' }} aria-hidden="true">✗</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Explanation */}
      {answered && q.explanation && (
        <div className="quiz-explanation" role="alert">
          <strong>Explanation:</strong> {q.explanation}
        </div>
      )}

      {/* Feedback & Next */}
      {answered && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 'var(--space-md)',
            flexWrap: 'wrap',
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.8rem',
              color: isCorrect ? '#2d6e2d' : 'var(--accent)',
              fontWeight: 700,
            }}
            aria-live="assertive"
          >
            {isCorrect ? '✓ Correct!' : `✗ The answer was: ${q.answer}`}
          </span>

          <button className="btn btn-primary" onClick={handleNext}>
            {isLast ? 'See Results →' : 'Next Question →'}
          </button>
        </div>
      )}

      <p
        style={{
          marginTop: 'var(--space-lg)',
          fontSize: '0.65rem',
          color: 'var(--mid)',
          fontFamily: 'var(--font-mono)',
        }}
      >
        Keyboard: A / B / C / D to answer
      </p>
    </div>
  );
}

function ScoreSummary({ score, total, wrongAnswers, onRetryWrong, onRestart }) {
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;

  let grade = 'F';
  if (pct >= 90) grade = 'A';
  else if (pct >= 80) grade = 'B';
  else if (pct >= 70) grade = 'C';
  else if (pct >= 60) grade = 'D';

  return (
    <div>
      <div className="score-summary" aria-label="Quiz results">
        <div
          className="score-summary__big"
          style={{ color: pct >= 70 ? 'var(--ink)' : 'var(--accent)' }}
        >
          {pct}%
        </div>
        <p className="score-summary__label">
          {score} correct of {total} — Grade: {grade}
        </p>

        <div className="score-summary__actions">
          {wrongAnswers.length > 0 && (
            <button className="btn btn-accent" onClick={onRetryWrong}>
              ↺ Retry Wrong ({wrongAnswers.length})
            </button>
          )}
          <button className="btn btn-primary" onClick={onRestart}>
            Restart Quiz
          </button>
        </div>
      </div>

      {/* Wrong answers review */}
      {wrongAnswers.length > 0 && (
        <div className="wrong-answers">
          <p className="wrong-answers__title">— Missed Questions —</p>
          {wrongAnswers.map((wa, i) => (
            <div key={i} className="wrong-item">
              <p className="wrong-item__question">{wa.question}</p>
              <p className="wrong-item__answer">
                Your answer: <span style={{ color: 'var(--accent)' }}>{wa.yourAnswer}</span>
                {' '}&nbsp;·&nbsp;{' '}
                Correct: <span style={{ color: 'var(--ink)', fontWeight: 700 }}>{wa.correctAnswer}</span>
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
