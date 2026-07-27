/**
 * hooks/useRecipeSession.js
 *
 * Central state machine for the fridge-to-recipe flow.
 * Handles: idle → loading → success | error
 * Guards against stale responses via an AbortController / generation counter.
 */

import { useCallback, useReducer, useRef } from 'react';
import { parseRecipeResponse } from '../utils/parseResponse';

const initialState = {
  status: 'idle',   // 'idle' | 'loading' | 'success' | 'error'
  recipe: null,
  error: null,
};

function reducer(state, action) {
  switch (action.type) {
    case 'GENERATE_START':
      return { ...initialState, status: 'loading' };
    case 'GENERATE_SUCCESS':
      return { status: 'success', recipe: action.recipe, error: null };
    case 'GENERATE_ERROR':
      return { status: 'error', recipe: null, error: action.error };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

export function useRecipeSession() {
  const [state, dispatch] = useReducer(reducer, initialState);
  // Monotonically increasing ID — lets us ignore stale in-flight responses
  const genId = useRef(0);

  const generate = useCallback(async (ingredientText) => {
    const currentId = ++genId.current;
    dispatch({ type: 'GENERATE_START' });

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: ingredientText }),
      });

      // If a newer request has already started, discard this response
      if (currentId !== genId.current) return;

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || `Server error ${res.status}`);
      }

      const data = await res.json();

      if (currentId !== genId.current) return;

      const recipe = parseRecipeResponse(data.content);
      dispatch({ type: 'GENERATE_SUCCESS', recipe });
    } catch (err) {
      if (currentId !== genId.current) return;
      dispatch({
        type: 'GENERATE_ERROR',
        error: err instanceof Error ? err.message : 'An unknown error occurred.',
      });
    }
  }, []);

  const retry = useCallback(
    (ingredientText) => generate(ingredientText),
    [generate]
  );

  const reset = useCallback(() => {
    genId.current++; // cancel any in-flight request
    dispatch({ type: 'RESET' });
  }, []);

  return {
    status: state.status,
    recipe: state.recipe,
    error: state.error,
    isLoading: state.status === 'loading',
    isSuccess: state.status === 'success',
    isError: state.status === 'error',
    generate,
    retry,
    reset,
  };
}
