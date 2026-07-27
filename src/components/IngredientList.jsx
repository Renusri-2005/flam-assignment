/**
 * components/IngredientList.jsx
 *
 * Renders the scaled ingredient list.
 * Each ingredient shows its scaled amount and, on demand,
 * a list of swap alternatives.
 */

import React, { useState } from 'react';

function scaleAmount(amount, scale) {
  if (!amount || scale === 1) return amount;
  // Try to scale numeric parts in the amount string
  return amount.replace(/(\d+\.?\d*)/g, (match) => {
    const scaled = parseFloat(match) * scale;
    return scaled % 1 === 0 ? String(scaled) : scaled.toFixed(1);
  });
}

function IngredientRow({ ingredient, scale }) {
  const [showSwaps, setShowSwaps] = useState(false);
  const hasSwaps = ingredient.swaps && ingredient.swaps.length > 0;
  const scaledAmount = scaleAmount(ingredient.amount, scale);

  return (
    <li className="ingredient-row">
      <div className="ingredient-main">
        <span className="ingredient-amount">{scaledAmount}</span>
        <span className="ingredient-name">{ingredient.name}</span>
        {hasSwaps && (
          <button
            className="btn btn-ghost swap-toggle"
            onClick={() => setShowSwaps((v) => !v)}
            aria-expanded={showSwaps}
            aria-label={`Show swaps for ${ingredient.name}`}
          >
            {showSwaps ? 'hide swaps' : 'swaps ↓'}
          </button>
        )}
      </div>
      {showSwaps && hasSwaps && (
        <ul className="swap-list" aria-label={`Substitutes for ${ingredient.name}`}>
          {ingredient.swaps.map((swap) => (
            <li key={swap} className="swap-item">⇄ {swap}</li>
          ))}
        </ul>
      )}
    </li>
  );
}

export function IngredientList({ ingredients, scale }) {
  return (
    <section className="recipe-section" aria-labelledby="ingredients-heading">
      <h3 className="recipe-section__title" id="ingredients-heading">Ingredients</h3>
      <ul className="ingredient-list">
        {ingredients.map((ing) => (
          <IngredientRow key={ing.name} ingredient={ing} scale={scale} />
        ))}
      </ul>
    </section>
  );
}
