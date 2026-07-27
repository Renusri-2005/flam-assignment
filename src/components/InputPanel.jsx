/**
 * components/InputPanel.jsx
 * Free-form ingredient text input + submit / reset controls.
 */

import React, { useState } from 'react';

const PLACEHOLDER = `e.g.
eggs, bacon, cheddar cheese
leftover rice, soy sauce, green onions, sesame oil
chicken breast, lemon, garlic, rosemary, olive oil`;

export function InputPanel({ onSubmit, isLoading, onReset, hasSession }) {
  const [text, setText] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (text.trim()) onSubmit(text.trim());
  }

  return (
    <form className="input-panel" onSubmit={handleSubmit} aria-label="Ingredient input">
      <div className="input-panel__header">
        <span className="input-panel__dot" aria-hidden="true" />
        <span className="input-panel__label">Ingredients in your fridge</span>
      </div>

      <div className="input-panel__body">
        <textarea
          id="ingredient-input"
          className="input-textarea"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={PLACEHOLDER}
          disabled={isLoading}
          rows={5}
          aria-label="List your ingredients"
        />

        <div className="input-footer">
          <span className="input-hint">
            List anything — one per line or comma-separated. The AI figures out what to cook.
          </span>

          <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
            {hasSession && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onReset}
                disabled={isLoading}
                id="reset-btn"
              >
                ↺ New Recipe
              </button>
            )}
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isLoading || !text.trim()}
              id="generate-btn"
            >
              {isLoading ? 'Cooking…' : '→ Generate Recipe'}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
