import { getApiKey, getModel, jsonResponse } from './_shared/claude.mjs';

export default async () => {
  const hasApiKey = Boolean(getApiKey());
  return jsonResponse({
    ok: true,
    service: 'prompt-craft-api',
    mode: hasApiKey ? 'live' : 'sample',
    model: hasApiKey ? getModel() : null,
    message: hasApiKey
      ? 'Claude API key detected. Live mode is active.'
      : 'No ANTHROPIC_API_KEY set. Running with sample responses.',
  });
};

export const config = {
  path: '/api/health',
  method: ['GET'],
};
