import { callClaudeJson, jsonResponse } from './_shared/claude.mjs';
import { buildSampleUnderstand, getLanguageMeta } from './_shared/samples.mjs';

export default async (req) => {
  try {
    const body = await req.json().catch(() => ({}));
    const idea = String(body?.idea || '').trim();
    const language = ['en', 'hi', 'mr'].includes(body?.language) ? body.language : 'en';

    if (!idea) {
      return jsonResponse({ error: 'Please enter or speak an idea first.' }, 400);
    }

    if (idea.length > 4000) {
      return jsonResponse({ error: 'Idea is too long. Please keep it under 4,000 characters.' }, 400);
    }

    const meta = getLanguageMeta(language);

    const system = [
      'You are Prompt Craft, a multilingual prompt-engineering assistant.',
      `The user chose "${meta.name}" as their UI language (their input may be in Marathi, Hindi, English, another language, or a mix such as Hinglish/Marathlish).`,
      'Your task:',
      `1. Write a clear, concise 1-2 sentence confirmation of what you understood in ${meta.name}.`,
      `2. Generate 3 short, skippable clarifying questions in ${meta.name} covering: (a) id="goal" (main goal), (b) id="audience" (target audience), (c) id="format" (output format).`,
      'Each question must have: id, label (2-3 words), question (1 short sentence), placeholder (short example), and suggestions (array of 3-4 short pill options).',
      'Return ONLY valid JSON with this exact shape:',
      '{ "understood": string, "questions": [{ "id": "goal"|"audience"|"format", "label": string, "question": string, "placeholder": string, "suggestions": string[] }] }',
    ].join('\n');

    const userMessage = `User's rough idea:\n${idea}`;

    const result = await callClaudeJson({ system, userMessage, maxTokens: 900 });

    if (result.mode === 'sample') {
      return jsonResponse(buildSampleUnderstand(idea, language));
    }

    const understood =
      typeof result.data?.understood === 'string' && result.data.understood.trim()
        ? result.data.understood.trim()
        : buildSampleUnderstand(idea, language).understood;

    const questions =
      Array.isArray(result.data?.questions) && result.data.questions.length > 0
        ? result.data.questions.slice(0, 3)
        : meta.questions;

    return jsonResponse({
      mode: 'live',
      language,
      understood,
      questions,
    });
  } catch (error) {
    return jsonResponse(
      { error: error?.message || 'Something went wrong while analyzing your idea.' },
      500
    );
  }
};

export const config = {
  path: '/api/understand',
  method: ['POST'],
};
