/**
 * api/generate.js
 *
 * POST /api/generate
 * Receives: { text: string }   — the user's ingredient list
 * Returns:  { content: string } — raw JSON string from the model
 *
 * Uses gemini-2.0-flash which reliably honours response_mime_type + systemInstruction.
 * The API key never reaches the browser.
 */

const MODEL = 'gemini-2.0-flash';
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

/**
 * System instruction — sent in the top-level `system_instruction` field so the
 * model treats it as a persistent directive, not part of the conversation.
 */
const SYSTEM_INSTRUCTION = `You are a recipe generator that outputs ONLY valid JSON.
Never output prose, markdown, code fences, bullet points, or any text outside the JSON object.
Your entire response must be a single, parseable JSON object that starts with { and ends with }.`;

/**
 * Schema description sent as the user turn — tells the model exactly what to produce.
 */
const SCHEMA_PROMPT = `Return a recipe JSON object with EXACTLY this structure:
{
  "title": "<recipe name>",
  "description": "<one sentence describing the dish>",
  "servings": <integer between 1 and 12>,
  "prepTime": "<e.g. 10 min>",
  "cookTime": "<e.g. 25 min>",
  "ingredients": [
    { "name": "<ingredient name>", "amount": "<quantity + unit>", "swaps": ["<substitute>"] }
  ],
  "steps": [
    { "instruction": "<what to do>", "tip": "<optional short tip or empty string>" }
  ],
  "tags": ["<tag1>", "<tag2>"]
}

Rules:
- ingredients: one entry per ingredient actually used. Each must have name, amount, and swaps (0-2 alternatives).
- steps: 4 to 10 entries. Each must have instruction and tip ("" if no tip).
- servings: a plain integer.
- tags: 2-5 lowercase tags such as "quick", "vegetarian", "one-pan".
- Output ONLY the JSON object, nothing else.`;

export async function POST(req) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return new Response(
      JSON.stringify({ message: 'GEMINI_API_KEY environment variable is not set.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return new Response(
      JSON.stringify({ message: 'Invalid request body.' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const { text } = body;
  if (!text || typeof text !== 'string' || !text.trim()) {
    return new Response(
      JSON.stringify({ message: 'text field is required.' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const payload = {
    // systemInstruction is supported by Gemini (not Gemma) and keeps the directive
    // out of the user turn so the model doesn't echo it back.
    system_instruction: {
      parts: [{ text: SYSTEM_INSTRUCTION }],
    },
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: `${SCHEMA_PROMPT}\n\nIngredients I have:\n${text.trim()}`,
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.4,
      maxOutputTokens: 2048,
      // Forces the model into JSON-only output mode
      response_mime_type: 'application/json',
    },
  };

  let geminiRes;
  try {
    geminiRes = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    return new Response(
      JSON.stringify({ message: 'Failed to reach the Gemini API. Check your network.' }),
      { status: 503, headers: { 'Content-Type': 'application/json' } }
    );
  }

  if (!geminiRes.ok) {
    const errText = await geminiRes.text().catch(() => '');
    return new Response(
      JSON.stringify({ message: `Gemini API error ${geminiRes.status}: ${errText.slice(0, 300)}` }),
      { status: geminiRes.status, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const geminiData = await geminiRes.json();
  const content =
    geminiData?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';

  console.log('[Gemini raw response]', content.slice(0, 300));

  if (!content) {
    return new Response(
      JSON.stringify({ message: 'Model returned an empty response.' }),
      { status: 502, headers: { 'Content-Type': 'application/json' } }
    );
  }

  return new Response(
    JSON.stringify({ content }),
    { status: 200, headers: { 'Content-Type': 'application/json' } }
  );
}
