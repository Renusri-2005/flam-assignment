/**
 * components/StepsList.jsx
 *
 * Renders the recipe steps as a checkable list.
 * Completed steps are visually crossed out.
 * An optional tip is shown inline below each step.
 */

import React from 'react';

export function StepsList({ steps, onToggle }) {
  const doneCount = steps.filter((s) => s.done).length;
  const pct = steps.length ? Math.round((doneCount / steps.length) * 100) : 0;

  return (
    <section className="recipe-section" aria-labelledby="steps-heading">
      <div className="steps-header">
        <h3 className="recipe-section__title" id="steps-heading">Steps</h3>
        <span className="steps-progress-label" aria-live="polite">
          {doneCount}/{steps.length}
        </span>
      </div>

      {/* Progress bar */}
      <div
        className="progress-track"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Recipe progress"
      >
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>

      <ol className="steps-list">
        {steps.map((step, i) => (
          <li
            key={i}
            className={`step-item${step.done ? ' step-item--done' : ''}`}
          >
            <label className="step-label">
              <input
                type="checkbox"
                className="step-checkbox"
                checked={step.done}
                onChange={() => onToggle(i)}
                aria-label={`Mark step ${i + 1} as ${step.done ? 'incomplete' : 'complete'}`}
              />
              <span className="step-number">{String(i + 1).padStart(2, '0')}</span>
              <span className="step-instruction">{step.instruction}</span>
            </label>
            {step.tip && (
              <p className="step-tip">
                <span className="step-tip__glyph">✦</span> {step.tip}
              </p>
            )}
          </li>
        ))}
      </ol>

      {doneCount === steps.length && steps.length > 0 && (
        <div className="steps-complete">
          <span className="steps-complete__glyph">✓</span>
          <span>All done — enjoy!</span>
        </div>
      )}
    </section>
  );
}
