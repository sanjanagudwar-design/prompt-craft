import { useCallback, useEffect, useState } from 'react';
import { Header } from './components/Header.jsx';
import { IdeaInputStep } from './components/IdeaInputStep.jsx';
import { ResultStep } from './components/ResultStep.jsx';
import { ErrorBanner, LoadingOverlay } from './components/StatusBanner.jsx';
import { StepIndicator } from './components/StepIndicator.jsx';
import { UnderstandStep } from './components/UnderstandStep.jsx';
import { useSpeechRecognition } from './hooks/useSpeechRecognition.js';
import { checkApiHealth, craftPrompt, understandIdea } from './lib/api.js';
import { getLanguageConfig } from './lib/languages.js';

export default function App() {
  const [step, setStep] = useState(1);
  const [language, setLanguage] = useState('en');
  const [apiMode, setApiMode] = useState('sample');

  const [idea, setIdea] = useState('');
  const [understood, setUnderstood] = useState('');
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});

  const [promptEn, setPromptEn] = useState('');
  const [promptLocal, setPromptLocal] = useState('');
  const [improvements, setImprovements] = useState([]);

  const [isLoading, setIsLoading] = useState(false);
  const [loadingLabel, setLoadingLabel] = useState('');
  const [error, setError] = useState('');

  const langConfig = getLanguageConfig(language);

  useEffect(() => {
    checkApiHealth().then((health) => {
      if (health?.mode) setApiMode(health.mode);
    });
  }, []);

  const handleFinalTranscript = useCallback((transcript) => {
    setIdea((prev) => {
      const trimmed = prev.trim();
      return trimmed ? `${trimmed} ${transcript}` : transcript;
    });
  }, []);

  const speech = useSpeechRecognition({
    lang: langConfig.speechLang,
    onFinalResult: handleFinalTranscript,
  });

  const handleLanguageChange = (nextLang) => {
    if (speech.isListening) {
      speech.stop();
    }
    setLanguage(nextLang);
    setError('');
  };

  const handleUnderstandSubmit = async () => {
    if (!idea.trim()) {
      setError('Please type or speak your idea before continuing.');
      return;
    }

    setError('');
    setIsLoading(true);
    setLoadingLabel('Understanding your idea…');

    try {
      const data = await understandIdea({ idea: idea.trim(), language });
      if (data.mode) setApiMode(data.mode);
      setUnderstood(data.understood || '');
      setQuestions(Array.isArray(data.questions) ? data.questions : []);
      setAnswers({});
      setStep(2);
    } catch (err) {
      setError(err?.message || 'Could not analyze your idea. Please try again.');
    } finally {
      setIsLoading(false);
      setLoadingLabel('');
    }
  };

  const handleCraft = async ({ skipAnswers = false, regenerate = false } = {}) => {
    setError('');
    setIsLoading(true);
    setLoadingLabel(regenerate ? 'Regenerating a fresh version…' : 'Crafting your final prompt…');

    try {
      const data = await craftPrompt({
        idea: idea.trim(),
        understood: understood.trim(),
        answers: skipAnswers ? {} : answers,
        language,
        regenerate,
      });

      if (data.mode) setApiMode(data.mode);
      setPromptEn(data.promptEn || '');
      setPromptLocal(data.promptLocal || '');
      setImprovements(Array.isArray(data.improvements) ? data.improvements : []);
      setStep(3);
    } catch (err) {
      setError(err?.message || 'Could not craft your prompt. Please try again.');
    } finally {
      setIsLoading(false);
      setLoadingLabel('');
    }
  };

  const handleAnswerChange = (id, value) => {
    setAnswers((prev) => ({ ...prev, [id]: value }));
  };

  const handleReset = () => {
    if (speech.isListening) speech.stop();
    setStep(1);
    setIdea('');
    setUnderstood('');
    setQuestions([]);
    setAnswers({});
    setPromptEn('');
    setPromptLocal('');
    setImprovements([]);
    setError('');
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header apiMode={apiMode} showReset={step > 1 || Boolean(idea.trim())} onReset={handleReset} />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        {/* Hero heading on Step 1 */}
        {step === 1 && (
          <div className="mb-7 text-center sm:mb-8">
            <h1 className="text-balance text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Speak your idea.{' '}
              <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                Craft your prompt.
              </span>
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-sm text-slate-600 sm:text-base">
              Turn rough voice or text thoughts in <strong>Marathi</strong>, <strong>Hindi</strong>,{' '}
              <strong>English</strong>, or a mix into clear, ready-to-use prompts for Claude and
              ChatGPT.
            </p>
          </div>
        )}

        <StepIndicator currentStep={step} />

        <ErrorBanner message={error} onDismiss={() => setError('')} />

        {isLoading ? (
          <LoadingOverlay label={loadingLabel} />
        ) : (
          <>
            {step === 1 && (
              <IdeaInputStep
                language={language}
                langConfig={langConfig}
                idea={idea}
                onLanguageChange={handleLanguageChange}
                onIdeaChange={setIdea}
                onSubmit={handleUnderstandSubmit}
                isLoading={isLoading}
                speech={speech}
              />
            )}

            {step === 2 && (
              <UnderstandStep
                langConfig={langConfig}
                understood={understood}
                onUnderstoodChange={setUnderstood}
                questions={questions}
                answers={answers}
                onAnswerChange={handleAnswerChange}
                onBack={() => setStep(1)}
                onSkip={() => handleCraft({ skipAnswers: true })}
                onCraft={() => handleCraft({ skipAnswers: false })}
                isLoading={isLoading}
              />
            )}

            {step === 3 && (
              <ResultStep
                language={language}
                langConfig={langConfig}
                promptEn={promptEn}
                promptLocal={promptLocal}
                improvements={improvements}
                onPromptEnChange={setPromptEn}
                onPromptLocalChange={setPromptLocal}
                onRegenerate={() => handleCraft({ skipAnswers: false, regenerate: true })}
                onBack={() => setStep(2)}
                onStartOver={handleReset}
                isLoading={isLoading}
              />
            )}
          </>
        )}
      </main>

      <footer className="border-t border-slate-200/70 bg-white/60 py-5 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-3xl px-4">
          <p>
            <strong>Prompt Craft</strong> — Built with React, Tailwind CSS, Web Speech API &amp;
            Claude API (Netlify Functions).
          </p>
          {apiMode !== 'live' && (
            <p className="mt-1 text-slate-400">
              Currently running in <strong>Sample Mode</strong> (no API key required). Add{' '}
              <code className="rounded bg-slate-100 px-1 py-0.5 text-slate-600">
                ANTHROPIC_API_KEY
              </code>{' '}
              on Netlify to enable live Claude responses.
            </p>
          )}
        </div>
      </footer>
    </div>
  );
}
