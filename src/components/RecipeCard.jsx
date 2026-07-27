/**
 * components/RecipeCard.jsx
 *
 * Displays the recipe header — title, description, tags,
 * and the scalable servings control.
 */

import React from 'react';

export function RecipeCard({ recipe, servings, onServingsChange }) {
  const scale = servings / recipe.servings;

  return (
    <div className="recipe-card">
      {/* Tags */}
      {recipe.tags.length > 0 && (
        <div className="recipe-tags" aria-label="Recipe tags">
          {recipe.tags.map((tag) => (
            <span key={tag} className="recipe-tag">{tag}</span>
          ))}
        </div>
      )}

      {/* Title */}
      <h2 className="recipe-title">{recipe.title}</h2>
      <p className="recipe-description">{recipe.description}</p>

      {/* Meta row */}
      <div className="session-meta">
        {recipe.prepTime && (
          <div className="session-meta__item">
            <span className="session-meta__value">{recipe.prepTime}</span>
            <span className="session-meta__label">Prep</span>
          </div>
        )}
        {recipe.prepTime && recipe.cookTime && <div className="session-meta__divider" aria-hidden="true" />}
        {recipe.cookTime && (
          <div className="session-meta__item">
            <span className="session-meta__value">{recipe.cookTime}</span>
            <span className="session-meta__label">Cook</span>
          </div>
        )}
        {(recipe.prepTime || recipe.cookTime) && <div className="session-meta__divider" aria-hidden="true" />}

        {/* Servings scaler */}
        <div className="session-meta__item">
          <div className="servings-control" role="group" aria-label="Servings">
            <button
              className="btn btn-ghost servings-btn"
              onClick={() => onServingsChange(Math.max(1, servings - 1))}
              aria-label="Decrease servings"
              id="servings-dec-btn"
              disabled={servings <= 1}
            >−</button>
            <span className="session-meta__value" aria-live="polite">{servings}</span>
            <button
              className="btn btn-ghost servings-btn"
              onClick={() => onServingsChange(Math.min(99, servings + 1))}
              aria-label="Increase servings"
              id="servings-inc-btn"
            >+</button>
          </div>
          <span className="session-meta__label">
            Servings{scale !== 1 && ` (×${scale % 1 === 0 ? scale : scale.toFixed(1)})`}
          </span>
        </div>
      </div>
    </div>
  );
}
