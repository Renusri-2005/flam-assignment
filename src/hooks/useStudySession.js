/**
 * useStudySession.js
 *
 * Custom hook that manages the full AI call lifecycle:
 * - Request cancellation via AbortController
 * - Race-condition guard (stale response rejection)
 * - Structured error states
 * - Parsed study data
 */

import { useState, useRef, useCallback } from 'react';
import { parseStudyResponse } from '../utils/parseResponse';

const IDLE = 'idle';
const LOADING = 'loading';
const SUCCESS = 'success';
const ERROR = 'error';

export function useStudySession() {
  const [status, setStatus] = useState(IDLE);
  const [session, setSession] = useState(null); // { flashcards, quizQuestions, topic }
  const [error, setError] = useState(null);

  // Used to cancel in-flight requests and guard against stale responses
  const abortRef = useRef(null);
  const requestIdRef = useRef(0);

  const generate = useCallback(async (userText) => {
    if (!userText || !userText.trim()) return;

    // Cancel any previous in-flight request
    if (abortRef.current) {
      abortRef.current.abort();
    }
    abortRef.current = new AbortController();

    // Increment request ID — any response from an older ID is ignored
    const currentRequestId = ++requestIdRef.current;

    setStatus(LOADING);
    setError(null);
    setSession(null);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: userText.trim() }),
        signal: abortRef.current.signal,
      });

      // Guard: ignore if a newer request has started
      if (requestIdRef.current !== currentRequestId) return;

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Server error: ${response.status}`);
      }

      const data = await response.json();

      // Guard again after awaiting the body
      if (requestIdRef.current !== currentRequestId) return;

      const parsed = parseStudyResponse(data.content ?? data.text ?? '');

      if (parsed.error) {
        setStatus(ERROR);
        setError({ type: 'parse', message: parsed.error });
        return;
      }

      setSession(parsed);
      setStatus(SUCCESS);
    } catch (err) {
      // Guard: ignore aborted requests
      if (err.name === 'AbortError') return;
      if (requestIdRef.current !== currentRequestId) return;

      setStatus(ERROR);
      setError({
        type: err.message?.includes('Failed to fetch') ? 'network' : 'server',
        message: err.message || 'An unexpected error occurred.',
      });
    }
  }, []);

  const retry = useCallback((userText) => {
    generate(userText);
  }, [generate]);

  const reset = useCallback(() => {
    if (abortRef.current) abortRef.current.abort();
    setStatus(IDLE);
    setSession(null);
    setError(null);
  }, []);

  return {
    status,
    session,
    error,
    isIdle: status === IDLE,
    isLoading: status === LOADING,
    isSuccess: status === SUCCESS,
    isError: status === ERROR,
    generate,
    retry,
    reset,
  };
}
