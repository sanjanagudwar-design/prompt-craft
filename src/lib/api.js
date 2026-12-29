import { fallbackCraft, fallbackUnderstand } from './sampleFallback.js';

async function safeFetchJson(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    const err = new Error('API endpoint returned non-JSON response');
    err.isStaticFallback = true;
    throw err;
  }

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error || `Request failed with status ${response.status}`);
  }

  return data;
}

export async function checkApiHealth() {
  try {
    return await safeFetchJson('/api/health', { method: 'GET' });
  } catch {
    return { ok: true, mode: 'sample', staticHost: true };
  }
}

export async function understandIdea({ idea, language }) {
  try {
    return await safeFetchJson('/api/understand', {
      method: 'POST',
      body: JSON.stringify({ idea, language }),
    });
  } catch (error) {
    // On static hosts (like GitHub Pages) or Vite dev without Netlify CLI,
    // gracefully fall back to browser sample responses so the app always works.
    if (error.isStaticFallback || error.name === 'TypeError') {
      return fallbackUnderstand(idea, language);
    }
    throw error;
  }
}

export async function craftPrompt({ idea, understood, answers, language, regenerate = false }) {
  try {
    return await safeFetchJson('/api/craft', {
      method: 'POST',
      body: JSON.stringify({ idea, understood, answers, language, regenerate }),
    });
  } catch (error) {
    if (error.isStaticFallback || error.name === 'TypeError') {
      return fallbackCraft({ idea, understood, answers, language, regenerate });
    }
    throw error;
  }
}
