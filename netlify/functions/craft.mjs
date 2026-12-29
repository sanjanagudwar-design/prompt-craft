import { callClaudeJson, jsonResponse } from './_shared/claude.mjs';
import { buildSampleCraft, getLanguageMeta } from './_shared/samples.mjs';

export default async (req) => {
  try {
    const body = await req.json().catch(() => ({}));
    const idea = String(body?.idea || '').trim();
    const understood = String(body?.understood || '').trim();
    const answers = body?.answers && typeof body.answers === 'object' ? body.answers : {};
    const language = ['en', 'hi', 'mr'].includes(body?.language) ? body.language : 'en';
    const regenerate = Boolean(body?.regenerate);

    if (!idea && !understood) {
      return jsonResponse({ error: 'Missing idea or understanding text.' }, 400);
    }

    const meta = getLanguageMeta(language);

    const system = [
      'You are Prompt Craft, an expert prompt engineer.',
      'Transform the user\'s rough multilingual idea and clarifying answers into an excellent, ready-to-paste prompt for AI tools like Claude or ChatGPT.',
      'Rules:',
      '- promptEn: Always write a crisp, well-structured, high-impact prompt in English (role, task, context, audience, format, guidelines).',
      `- promptLocal: Write the equivalent prompt in ${meta.name}. (If language is English, you may offer a tighter/same polished English version.)`,
      `- improvements: Return 3-5 concise bullet strings in ${meta.name} explaining specifically what you improved compared to the rough input.`,
      regenerate
        ? '- This is a REGENERATE request: provide a noticeably fresher angle, phrasing, or structure.'
        : '- Make the prompt immediately copy-pasteable with zero meta commentary inside the prompt text.',
      'Return ONLY valid JSON with this exact shape:',
      '{ "promptEn": string, "promptLocal": string, "improvements": string[] }',
    ].join('\n');

    const userMessage = [
      `Language code: ${language} (${meta.name})`,
      `Original rough idea: ${idea}`,
      understood ? `Confirmed understanding: ${understood}` : null,
      `Goal answer: ${answers.goal || 'Skipped'}`,
      `Audience answer: ${answers.audience || 'Skipped'}`,
      `Output format answer: ${answers.format || 'Skipped'}`,
      regenerate ? 'Please generate a fresh, improved variation.' : null,
    ]
      .filter(Boolean)
      .join('\n');

    const result = await callClaudeJson({ system, userMessage, maxTokens: 1400 });

    if (result.mode === 'sample') {
      return jsonResponse(buildSampleCraft({ idea, understood, answers, language, regenerate }));
    }

    const fallback = buildSampleCraft({ idea, understood, answers, language, regenerate });

    return jsonResponse({
      mode: 'live',
      language,
      promptEn:
        typeof result.data?.promptEn === 'string' && result.data.promptEn.trim()
          ? result.data.promptEn.trim()
          : fallback.promptEn,
      promptLocal:
        typeof result.data?.promptLocal === 'string' && result.data.promptLocal.trim()
          ? result.data.promptLocal.trim()
          : fallback.promptLocal,
      improvements:
        Array.isArray(result.data?.improvements) && result.data.improvements.length > 0
          ? result.data.improvements
          : fallback.improvements,
    });
  } catch (error) {
    return jsonResponse(
      { error: error?.message || 'Something went wrong while crafting your prompt.' },
      500
    );
  }
};

export const config = {
  path: '/api/craft',
  method: ['POST'],
};
