const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages';
const DEFAULT_MODEL = 'claude-3-5-sonnet-20241022';

export function getApiKey() {
  if (typeof globalThis.Netlify !== 'undefined' && globalThis.Netlify?.env?.get) {
    return globalThis.Netlify.env.get('ANTHROPIC_API_KEY') || '';
  }
  return process.env.ANTHROPIC_API_KEY || '';
}

export function getModel() {
  if (typeof globalThis.Netlify !== 'undefined' && globalThis.Netlify?.env?.get) {
    return globalThis.Netlify.env.get('CLAUDE_MODEL') || DEFAULT_MODEL;
  }
  return process.env.CLAUDE_MODEL || DEFAULT_MODEL;
}

export function extractJson(text) {
  if (!text || typeof text !== 'string') {
    throw new Error('Empty response from Claude API');
  }

  const trimmed = text.trim();

  // Direct JSON parse
  try {
    return JSON.parse(trimmed);
  } catch {
    // Strip markdown code fences if present
    const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenceMatch) {
      return JSON.parse(fenceMatch[1].trim());
    }

    // Extract first top-level JSON object
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    if (start !== -1 && end !== -1 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1));
    }

    throw new Error('Could not parse JSON from Claude response');
  }
}

export async function callClaudeJson({ system, userMessage, maxTokens = 1200 }) {
  const apiKey = getApiKey();
  if (!apiKey) {
    return { mode: 'sample', data: null };
  }

  const response = await fetch(ANTHROPIC_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: getModel(),
      max_tokens: maxTokens,
      system,
      messages: [{ role: 'user', content: userMessage }],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    let detail = `Claude API returned status ${response.status}`;
    try {
      const parsed = JSON.parse(errorText);
      if (parsed?.error?.message) {
        detail = parsed.error.message;
      }
    } catch {
      // Keep generic status detail
    }
    throw new Error(detail);
  }

  const result = await response.json();
  const textBlock = result?.content?.find((block) => block.type === 'text');
  const data = extractJson(textBlock?.text || '');
  return { mode: 'live', data };
}

export function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}
