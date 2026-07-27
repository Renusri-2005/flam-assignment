/**
 * components/LoadingState.jsx
 * Skeleton shimmer while the model is generating.
 */

import React from 'react';

export function LoadingState() {
  return (
    <div className="loading-state" aria-busy="true" aria-label="Generating recipe…">
      <p className="loading-label">◌ Generating your recipe…</p>
      <div className="loading-card">
        <div className="skeleton-line" style={{ width: '55%' }} />
        <div className="skeleton-line" style={{ width: '80%' }} />
        <div className="skeleton-line" style={{ width: '70%' }} />
      </div>
      <div className="loading-card">
        <div className="skeleton-line" style={{ width: '30%' }} />
        <div className="skeleton-line" style={{ width: '90%' }} />
        <div className="skeleton-line" style={{ width: '60%' }} />
        <div className="skeleton-line" style={{ width: '75%' }} />
      </div>
    </div>
  );
}
