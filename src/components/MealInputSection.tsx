import { useEffect, useRef } from 'react';
import {
  AlertCircle,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Sparkles,
  Square,
  Wand2,
} from 'lucide-react';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { FolkRosette } from './FolkArt';
import type { SpeechLanguage, VoiceMode } from '../types/nutrition';

interface PendingClarification {
  originalDescription: string;
  question: string;
}

interface MealInputSectionProps {
  voiceMode: VoiceMode;
  language: SpeechLanguage;
  onLanguageChange: (lang: SpeechLanguage) => void;
  inputValue: string;
  onInputChange: (value: string) => void;
  onAppendInput: (chunk: string) => void;
  onSubmit: (overrideText?: string) => void;
  onSkipClarification: () => void;
  onResetClarification: () => void;
  pendingClarification: PendingClarification | null;
  isAnalyzing: boolean;
  errorMessage: string | null;
  focusTrigger: number;
  onListeningChange?: (listening: boolean) => void;
}

const SAMPLE_PROMPTS = [
  'Aaj maine do roti, ek katori dal aur thodi aloo gobhi khayi.',
  '2 idli and 1 dosa for breakfast',
  '1 katori rajma and 1 katori chawal',
];

export function MealInputSection({
  voiceMode,
  language,
  onLanguageChange,
  inputValue,
  onInputChange,
  onAppendInput,
  onSubmit,
  onSkipClarification,
  onResetClarification,
  pendingClarification,
  isAnalyzing,
  errorMessage,
  focusTrigger,
  onListeningChange,
}: MealInputSectionProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const {
    isSupported,
    status: speechStatus,
    interimText,
    errorMessage: speechError,
    startListening,
    stopListening,
    cancelListening,
    resetSpeechState,
  } = useSpeechRecognition({
    language,
    onFinalTranscript: onAppendInput,
  });

  useEffect(() => {
    onListeningChange?.(speechStatus === 'listening');
    return () => onListeningChange?.(false);
  }, [speechStatus, onListeningChange]);

  // Auto-focus the meal input in Wispr Flow mode when entering meal-logging area or clarification
  useEffect(() => {
    if (voiceMode === 'wispr' && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [voiceMode, focusTrigger, pendingClarification]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    cancelListening();
    onSubmit();
  };

  const handleQuickAnswer = (answerText: string) => {
    cancelListening();
    onSubmit(answerText);
  };

  return (
    <section
      id="log-meal-section"
      className="paper-card meal-input-card"
      aria-labelledby="describe-meal-heading"
    >
      <div className="meal-input-header">
        <div>
          <h2 id="describe-meal-heading" className="section-title-folk">
            {pendingClarification ? 'ONE QUICK DETAIL' : 'DESCRIBE YOUR MEAL'}
          </h2>
          {voiceMode === 'wispr' ? (
            <p className="mode-helper">
              <Sparkles size={14} className="inline-icon coral" />
              Click the box, activate <strong>Wispr Flow</strong> on your device, and speak
              naturally. Your dictated words will appear right here.
            </p>
          ) : (
            <p className="mode-helper">
              <Mic size={14} className="inline-icon teal" />
              Tap the microphone to speak in English or Hindi, or type your meal below.
            </p>
          )}
        </div>

        {voiceMode === 'builtin' && (
          <div className="lang-picker" title="Speech recognition language">
            <label htmlFor="speech-lang" className="sr-only">
              Voice language
            </label>
            <select
              id="speech-lang"
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as SpeechLanguage)}
              disabled={speechStatus === 'listening'}
              className="lang-select"
            >
              <option value="en-IN">English (India)</option>
              <option value="hi-IN">Hindi (हिन्दी)</option>
            </select>
          </div>
        )}
      </div>

      {pendingClarification && (
        <div className="clarification-banner" role="status">
          <div className="clarification-top">
            <span className="clarification-label">
              <FolkRosette size={13} />
              Follow-up question
            </span>
            <button type="button" className="text-link" onClick={onResetClarification}>
              Start over
            </button>
          </div>
          <p className="clarification-question">{pendingClarification.question}</p>
          <p className="clarification-context">
            Meal: &ldquo;{pendingClarification.originalDescription}&rdquo;
          </p>
          <div className="quick-reply-row">
            <button
              type="button"
              className="chip-btn"
              onClick={() => handleQuickAnswer('Yes, normal amount of ghee/oil')}
              disabled={isAnalyzing}
            >
              Yes, normal ghee / oil
            </button>
            <button
              type="button"
              className="chip-btn"
              onClick={() => handleQuickAnswer('No, plain without extra ghee')}
              disabled={isAnalyzing}
            >
              No, plain / light
            </button>
            <button
              type="button"
              className="text-link"
              onClick={onSkipClarification}
              disabled={isAnalyzing}
            >
              Skip
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleFormSubmit} className="meal-form">
        <div
          className={`textarea-shell ${voiceMode === 'wispr' ? 'is-wispr-focus' : ''} ${
            speechStatus === 'listening' ? 'is-listening' : ''
          }`}
        >
          <textarea
            ref={textareaRef}
            id="meal-description-input"
            className="meal-textarea"
            rows={3}
            placeholder="Tell me what you ate..."
            value={inputValue}
            onChange={(e) => onInputChange(e.target.value)}
            aria-label="Describe your meal"
          />

          {interimText && (
            <div className="interim-preview" aria-live="polite">
              Hearing: <span>{interimText}</span>
            </div>
          )}

          <div className="input-toolbar">
            {voiceMode === 'wispr' ? (
              <div className="wispr-status-pill">
                <span className="status-dot" />
                Ready for Wispr Flow dictation
              </div>
            ) : (
              <div className="mic-controls">
                {speechStatus === 'listening' ? (
                  <button type="button" className="btn-mic is-active" onClick={stopListening}>
                    <span className="mic-pulse" aria-hidden="true" />
                    <Square size={14} fill="currentColor" />
                    <span>Listening… Tap to stop</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn-mic"
                    onClick={startListening}
                    disabled={!isSupported || isAnalyzing}
                    aria-label="Start voice recognition"
                  >
                    {isSupported ? <Mic size={16} /> : <MicOff size={16} />}
                    <span>{isSupported ? 'Speak meal' : 'Mic unavailable'}</span>
                  </button>
                )}

                {(speechStatus === 'error' || speechStatus === 'permission-denied') && (
                  <button type="button" className="btn-retry" onClick={startListening}>
                    <RotateCcw size={14} />
                    Retry
                  </button>
                )}
              </div>
            )}

            <div className="submit-controls">
              {inputValue.trim() && (
                <button
                  type="button"
                  className="btn-clear"
                  onClick={() => {
                    cancelListening();
                    onInputChange('');
                    resetSpeechState();
                  }}
                  disabled={isAnalyzing}
                >
                  Clear
                </button>
              )}
              <button
                type="submit"
                className="btn-folk btn-folk-primary"
                disabled={isAnalyzing || !inputValue.trim()}
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 size={16} className="spin" />
                    <span>ANALYZING…</span>
                  </>
                ) : (
                  <>
                    <span className="btn-circle-badge">
                      <Wand2 size={13} color="#0B2B4C" />
                    </span>
                    <span>{pendingClarification ? 'UPDATE & ESTIMATE' : 'ANALYZE MEAL'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>

      {voiceMode === 'builtin' && speechStatus === 'unsupported' && (
        <div className="notice-banner is-warning" role="status">
          <AlertCircle size={16} />
          <span>
            Browser speech recognition isn&apos;t available here (best supported in Chrome/Edge).
            You can type your meal directly above or switch to Wispr Flow.
          </span>
        </div>
      )}

      {voiceMode === 'builtin' && speechError && (
        <div className="notice-banner is-error" role="alert">
          <AlertCircle size={16} />
          <span>{speechError}</span>
        </div>
      )}

      {errorMessage && (
        <div className="notice-banner is-error" role="alert">
          <AlertCircle size={16} />
          <span>{errorMessage}</span>
        </div>
      )}

      {voiceMode === 'builtin' && isSupported && (
        <p className="browser-note">
          Built-in voice uses your browser&apos;s Speech API. Recognition accuracy and Hinglish
          code-switching vary by browser.
        </p>
      )}

      {!pendingClarification && (
        <div className="sample-prompts">
          <span className="sample-label">Try an example:</span>
          {SAMPLE_PROMPTS.map((sample) => (
            <button
              key={sample}
              type="button"
              className="sample-chip"
              onClick={() => onInputChange(sample)}
            >
              {sample}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
