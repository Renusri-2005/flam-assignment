/**
 * utils/parseResponse.js
 *
 * Parses and validates the raw JSON string returned by the model into a
 * typed recipe object. Throws a descriptive Error on any bad output so
 * the hook can surface a meaningful message instead of crashing.
 */

/**
 * Strip markdown fences and trim whitespace the model sometimes adds
 * even when told not to.
 */
function extractJson(raw) {
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenced) return fenced[1].trim();

  const firstBrace = raw.indexOf('{');
  const lastBrace = raw.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    return raw.slice(firstBrace, lastBrace + 1);
  }

  return raw.trim();
}

function assertString(val, field) {
  if (typeof val !== 'string' || !val.trim()) {
    throw new Error(`Model response missing or empty: "${field}".`);
  }
}

function assertArray(val, field) {
  if (!Array.isArray(val) || val.length === 0) {
    throw new Error(`Model response missing or empty array: "${field}".`);
  }
}

/**
 * @param {string} raw  — raw string from the API response
 * @returns {{ title, description, servings, prepTime, cookTime, ingredients, steps, tags }}
 */
export function parseRecipeResponse(raw) {
  if (!raw || typeof raw !== 'string' || !raw.trim()) {
    throw new Error('Model returned an empty response.');
  }

  let parsed;
  try {
    parsed = JSON.parse(extractJson(raw));
  } catch {
    throw new Error('Model returned malformed JSON. Try again.');
  }

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new Error('Unexpected response shape from model.');
  }

  // Required string fields
  assertString(parsed.title, 'title');
  assertString(parsed.description, 'description');

  // Servings — coerce to int, clamp to 1–99
  const servings = parseInt(parsed.servings, 10);
  if (isNaN(servings) || servings < 1) {
    throw new Error('Model returned invalid "servings" value.');
  }

  // ingredients
  assertArray(parsed.ingredients, 'ingredients');
  const ingredients = parsed.ingredients.map((item, i) => {
    if (!item || typeof item.name !== 'string' || !item.name.trim()) {
      throw new Error(`Ingredient at index ${i} is missing a name.`);
    }
    return {
      name: String(item.name).trim(),
      amount: typeof item.amount === 'string' ? item.amount.trim() : '',
      swaps: Array.isArray(item.swaps)
        ? item.swaps.filter((s) => typeof s === 'string' && s.trim()).map((s) => s.trim())
        : [],
    };
  });

  // steps
  assertArray(parsed.steps, 'steps');
  const steps = parsed.steps.map((step, i) => {
    if (!step || typeof step.instruction !== 'string' || !step.instruction.trim()) {
      throw new Error(`Step at index ${i} is missing an instruction.`);
    }
    return {
      instruction: step.instruction.trim(),
      tip: typeof step.tip === 'string' ? step.tip.trim() : '',
      done: false,
    };
  });

  // tags — optional but normalise
  const tags = Array.isArray(parsed.tags)
    ? parsed.tags.filter((t) => typeof t === 'string' && t.trim()).map((t) => t.trim())
    : [];

  return {
    title: parsed.title.trim(),
    description: parsed.description.trim(),
    servings: Math.min(servings, 99),
    prepTime: typeof parsed.prepTime === 'string' ? parsed.prepTime : '',
    cookTime: typeof parsed.cookTime === 'string' ? parsed.cookTime : '',
    ingredients,
    steps,
    tags,
  };
}
