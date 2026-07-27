import React, { useState, useCallback } from 'react';
import './index.css';
import { useRecipeSession } from './hooks/useRecipeSession';
import { InputPanel } from './components/InputPanel';
import { RecipeCard } from './components/RecipeCard';
import { IngredientList } from './components/IngredientList';
import { StepsList } from './components/StepsList';
import { LoadingState } from './components/LoadingState';
import { ErrorState } from './components/ErrorState';

export default function App() {
  const { status, recipe, error, isLoading, isSuccess, isError, generate, retry, reset } =
    useRecipeSession();

  const [lastInput, setLastInput] = useState('');
  // Servings override — starts at whatever the model returned
  const [servings, setServings] = useState(null);
  // Local step-done state (array of booleans) so ticking doesn't re-render everything
  const [stepsDone, setStepsDone] = useState([]);

  function handleSubmit(text) {
    setLastInput(text);
    setServings(null);
    setStepsDone([]);
    generate(text);
  }

  // Initialise local state once recipe arrives
  React.useEffect(() => {
    if (isSuccess && recipe) {
      setServings(recipe.servings);
      setStepsDone(recipe.steps.map(() => false));
    }
  }, [isSuccess, recipe]);

  const handleToggleStep = useCallback((index) => {
    setStepsDone((prev) => prev.map((done, i) => (i === index ? !done : done)));
  }, []);

  // Merge local done-state back into steps for rendering
  const stepsWithDone = isSuccess && recipe
    ? recipe.steps.map((step, i) => ({ ...step, done: stepsDone[i] ?? false }))
    : [];

  const scale = isSuccess && recipe && servings ? servings / recipe.servings : 1;

  return (
    <div className="app-shell">
      {/* ── Header ── */}
      <header className="site-header">
        <h1 className="site-logo">
          Fridge<span>Forge</span>
        </h1>
        <p className="site-tagline">ingredients → recipe, instantly</p>
      </header>

      {/* ── Main ── */}
      <main className="main-content">
        <InputPanel
          onSubmit={handleSubmit}
          isLoading={isLoading}
          onReset={reset}
          hasSession={isSuccess || isError}
        />

        {isLoading && <LoadingState />}

        {isError && (
          <ErrorState
            error={error}
            onRetry={() => retry(lastInput)}
            onReset={reset}
          />
        )}

        {isSuccess && recipe && servings !== null && (
          <>
            <RecipeCard
              recipe={recipe}
              servings={servings}
              onServingsChange={setServings}
            />

            <div className="recipe-columns">
              <IngredientList ingredients={recipe.ingredients} scale={scale} />
              <StepsList steps={stepsWithDone} onToggle={handleToggleStep} />
            </div>
          </>
        )}

        {/* Idle empty state */}
        {status === 'idle' && (
          <div className="empty-state">
            <span className="empty-state__glyph" aria-hidden="true">◈</span>
            <h2 className="empty-state__title">What's in your fridge?</h2>
            <p className="empty-state__body">
              Type your ingredients above — leftovers, whatever's about to expire, a random haul.
              The AI will create a recipe with step-by-step instructions and ingredient swaps.
            </p>
          </div>
        )}
      </main>

      {/* ── Footer ── */}
      <footer className="site-footer">
        <span className="site-footer__text">FridgeForge — Frontend Internship Assignment</span>
        <span className="site-footer__text">Gemma 4 26B · Vite · React</span>
      </footer>
    </div>
  );
}
