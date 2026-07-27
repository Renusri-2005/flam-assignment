import React, { useState, useCallback, useEffect } from 'react';

export function FlashcardDeck({ flashcards }) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [seenIds, setSeenIds] = useState(new Set());

  const total = flashcards.length;
  const card = flashcards[currentIdx];

  // Reset flip when card changes
  useEffect(() => {
    setIsFlipped(false);
  }, [currentIdx]);

  const flip = useCallback(() => {
    setIsFlipped((f) => !f);
    setSeenIds((prev) => new Set(prev).add(card.id));
  }, [card]);

  const prev = useCallback(() => {
    setCurrentIdx((i) => (i > 0 ? i - 1 : i));
  }, []);

  const next = useCallback(() => {
    setCurrentIdx((i) => (i < total - 1 ? i + 1 : i));
  }, [total]);

  // Keyboard navigation
  useEffect(() => {
    function onKey(e) {
      if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT') return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next();
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') prev();
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        flip();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [flip, prev, next]);

  const progress = ((currentIdx + 1) / total) * 100;
  const seenCount = seenIds.size;

  return (
    <div className="flashcard-deck">
      {/* Session meta — the hero counter element */}
      <div className="session-meta" role="status" aria-live="polite">
        <div className="session-meta__item">
          <span className="session-meta__value">{seenCount}</span>
          <span className="session-meta__label">Reviewed</span>
        </div>
        <div className="session-meta__divider" aria-hidden="true" />
        <div className="session-meta__item">
          <span className="session-meta__value">{total - seenCount}</span>
          <span className="session-meta__label">Remaining</span>
        </div>
        <div className="session-meta__divider" aria-hidden="true" />
        <div className="session-meta__item">
          <span className="session-meta__value">{total}</span>
          <span className="session-meta__label">Total Cards</span>
        </div>
      </div>

      <div className="progress-track" role="progressbar" aria-valuenow={currentIdx + 1} aria-valuemax={total}>
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>

      {/* Dominant counter */}
      <div className="card-counter" aria-label={`Card ${currentIdx + 1} of ${total}`}>
        {String(currentIdx + 1).padStart(2, '0')}
        <span className="card-counter__total">/{String(total).padStart(2, '0')}</span>
      </div>

      {/* The card */}
      <div
        className="flashcard-wrapper"
        onClick={flip}
        role="button"
        tabIndex={0}
        aria-label={isFlipped ? 'Card back — click to flip' : 'Card front — click to flip'}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), flip())}
      >
        <div className={`flashcard-inner${isFlipped ? ' flipped' : ''}`}>
          {/* Front */}
          <div className="flashcard-face flashcard-face--front">
            <span className="flashcard-badge">Question</span>
            <p className="flashcard-text">{card.front}</p>
            <span className="flashcard-hint">Click or press Space to reveal</span>
          </div>

          {/* Back */}
          <div className="flashcard-face flashcard-face--back">
            <span className="flashcard-badge" style={{ color: 'var(--mid)' }}>Answer</span>
            <p className="flashcard-text">{card.back}</p>
            <span className="flashcard-hint" style={{ color: 'var(--mid)' }}>Click to flip back</span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="card-nav" aria-label="Flashcard navigation">
        <button
          className="btn btn-secondary"
          onClick={prev}
          disabled={currentIdx === 0}
          aria-label="Previous card"
        >
          ← Prev
        </button>

        <button
          className="btn btn-primary"
          onClick={flip}
          aria-pressed={isFlipped}
        >
          {isFlipped ? '↩ Question' : '↓ Answer'}
        </button>

        <button
          className="btn btn-secondary"
          onClick={next}
          disabled={currentIdx === total - 1}
          aria-label="Next card"
        >
          Next →
        </button>
      </nav>

      <p style={{ fontSize: '0.65rem', color: 'var(--mid)', fontFamily: 'var(--font-mono)' }}>
        Keyboard: ← → to navigate · Space to flip
      </p>
    </div>
  );
}
