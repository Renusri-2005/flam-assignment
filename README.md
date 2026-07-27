# StudyForge — AI Study Assistant

A React application that takes free-form text or a topic and turns it into interactive flashcards and quiz questions powered by the Gemini AI API.

---

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure your API key

Copy the example env file and add your Gemini key:

```bash
cp .env.example .env
```

Edit `.env`:

```
GEMINI_API_KEY=your_actual_gemini_api_key_here
```

Get a free key at [Google AI Studio](https://aistudio.google.com/app/apikey).

### 3. Run the dev server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

---

## How It Works

1. Paste notes, a textbook excerpt, or just type a topic into the input box.
2. Click **Generate Study Set**.
3. The request goes to `/api/generate` — a **server-side Vite middleware** that calls the Gemini API. Your API key never reaches the browser.
4. The AI responds with a JSON object containing `flashcards` and `quiz`.
5. The client parses, validates, and renders the data as interactive components.

### Flashcard Mode

- Click a card (or press **Space**) to flip between question and answer.
- Navigate with **← →** arrow keys or Prev/Next buttons.
- Session meta tracks how many cards you've reviewed.

### Quiz Mode

- Press **A / B / C / D** or click an option to answer.
- Correct/incorrect feedback shows after each answer.
- Explanations appear below wrong answers.
- At the end: your percentage score, a grade, and a list of missed questions.
- **Retry Wrong** re-runs only the questions you missed.

---

## AI Usage Note

This project uses **Google Gemma 4 26B (`gemma-4-26b-a4b-it`)** via the Google AI REST API.

- The system prompt instructs the model to return strict JSON with a defined schema.
- AI was **not used** to write the application code — only to generate study content at runtime.
- Gemini was also used during development to sketch an initial prompt template (then refined manually).

---

## Failure Handling

The assignment specifically emphasizes handling AI failures. Here's how each case is covered:

| Failure | Handling |
|---|---|
| Network error (no connection) | Caught as `AbortError` / fetch failure → `ErrorState` with "Network Unreachable" |
| Server error (5xx) | Non-OK HTTP status → `ErrorState` with status code |
| Malformed JSON | `parseResponse.js` tries 3 extraction strategies (direct, code-fence, substring) |
| Wrong shape (missing keys) | Per-item validators filter out bad items before rendering |
| Empty response | Detected after parsing → `ErrorState` with "Invalid Response" |
| Stale response race condition | `requestIdRef` increments on each call; responses with outdated IDs are silently dropped |
| Cancelled request | `AbortController` cancels the in-flight fetch when a new one starts |
| Slow response | Loading skeleton with shimmer animation; no timeout (Gemini is usually < 15s) |

---

## Known Limitations

- **No streaming**: The response is fetched in full before rendering. Streaming is listed in stretch goals; the architecture (full response → parse → render) would need restructuring to stream into partial components.
- **No session persistence**: Sessions are in-memory only. Refreshing the page clears everything. Adding localStorage persistence is straightforward but wasn't prioritized.
- **Gemini Flash consistency**: On very short or ambiguous inputs, the model occasionally returns fewer items than requested. The minimum thresholds in the parser (`>= 1` flashcard or quiz item) will render whatever arrives.
- **No refinement loop**: Follow-up prompts to edit the existing set are not implemented.

---

## Time Spent

| Task | Time |
|---|---|
| Assignment reading + planning | 30 min |
| Design system + CSS | 1 hr |
| `parseResponse.js` + `useStudySession.js` | 1.5 hr |
| `FlashcardDeck` component | 45 min |
| `QuizMode` component (with reducer) | 1.5 hr |
| Error/Loading states | 30 min |
| Vite API plugin + `api/generate.js` | 1 hr |
| README + polish | 30 min |
| **Total** | **~7.25 hrs** |

---

## Tech Stack

- **Frontend**: React 18 (functional components, hooks, `useReducer`)
- **Bundler**: Vite 6
- **Styling**: Vanilla CSS with CSS custom properties — no framework
- **AI**: Google Gemini 1.5 Flash (REST API)
- **API key security**: Vite server middleware — key stays in Node.js process, never in the browser bundle
