/**
 * components/ErrorState.jsx
 * Displays a friendly error with a retry / reset option.
 */

import React from 'react';

export function ErrorState({ error, onRetry, onReset }) {
  return (
    <div className="error-state" role="alert">
      <span className="error-state__code">Error</span>
      <p className="error-state__title">Something went wrong</p>
      <p className="error-state__message">{error}</p>
      <div className="error-state__actions">
        {onRetry && (
          <button className="btn btn-primary" onClick={onRetry} id="retry-btn">
            ↺ Retry
          </button>
        )}
        <button className="btn btn-secondary" onClick={onReset} id="error-reset-btn">
          Start Over
        </button>
      </div>
    </div>
  );
}
