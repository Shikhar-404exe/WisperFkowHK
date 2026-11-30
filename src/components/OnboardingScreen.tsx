import { useState } from 'react';
import { ArrowRight, ExternalLink, Mic, Sparkles } from 'lucide-react';
import { FolkFlowerMark, FolkRosette } from './FolkArt';
import type { VoiceMode } from '../types/nutrition';

interface OnboardingScreenProps {
  onComplete: (mode: VoiceMode) => void;
}

export function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [choice, setChoice] = useState<'yes' | 'no' | null>(null);

  return (
    <main className="onboarding-shell">
      <div className="onboarding-card">
        <div className="onboarding-crest">
          <div className="brand-lockup">
            <FolkFlowerMark size={38} />
            <div>
              <span className="brand-name">NUTRIGHAR</span>
              <span className="brand-tag">VOICE NUTRITION</span>
            </div>
          </div>
        </div>

        <h1 className="onboarding-title">WELCOME TO NUTRIGHAR</h1>

        <div className="folk-rule" aria-hidden="true">
          <span className="folk-rule-line" />
          <FolkRosette size={16} />
          <span className="folk-rule-line" />
        </div>

        <p className="onboarding-subtitle">Your voice-first nutrition companion.</p>

        <div className="onboarding-question-block">
          <h2 className="onboarding-question">Do you already have Wispr Flow?</h2>

          <div className="choice-grid" role="radiogroup" aria-label="Do you already have Wispr Flow?">
            <button
              type="button"
              className={`choice-card ${choice === 'yes' ? 'is-selected' : ''}`}
              onClick={() => setChoice('yes')}
            >
              <span className="choice-badge">A</span>
              <span className="choice-text">
                <strong>Yes, I have Wispr Flow.</strong>
                <small>Dictate meals naturally anywhere on my device</small>
              </span>
            </button>

            <button
              type="button"
              className={`choice-card ${choice === 'no' ? 'is-selected' : ''}`}
              onClick={() => setChoice('no')}
            >
              <span className="choice-badge">B</span>
              <span className="choice-text">
                <strong>No, I don&apos;t have Wispr Flow.</strong>
                <small>Use NutriGhar&apos;s built-in voice or typing</small>
              </span>
            </button>
          </div>
        </div>

        {choice === 'yes' && (
          <div className="onboarding-followup is-wispr">
            <div className="followup-badge">
              <Sparkles size={16} />
              <span>Wispr Flow Ready</span>
            </div>
            <p>
              Great! You can use Wispr Flow to describe your meals naturally. Click the meal input
              field, activate Wispr Flow on your device and start speaking. Your dictated words will
              appear here.
            </p>
            <div className="followup-actions">
              <button
                type="button"
                className="btn-folk btn-folk-primary"
                onClick={() => onComplete('wispr')}
              >
                <span className="btn-circle-badge">
                  <FolkRosette size={14} />
                </span>
                <span>START TRACKING MEALS</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {choice === 'no' && (
          <div className="onboarding-followup is-fallback">
            <div className="followup-badge is-coral">
              <Mic size={16} />
              <span>Recommended Setup</span>
            </div>
            <p>
              For the best voice-dictation experience, we recommend Wispr Flow. It helps turn your
              natural speech into text so you can log meals without typing.
            </p>
            <div className="followup-actions">
              <a
                href="https://wisprflow.ai/downloads"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-folk btn-folk-primary"
              >
                <span className="btn-circle-badge">
                  <FolkRosette size={14} />
                </span>
                <span>GET WISPR FLOW</span>
                <ExternalLink size={15} />
              </a>
              <button
                type="button"
                className="btn-folk btn-folk-outline"
                onClick={() => onComplete('builtin')}
              >
                <span>CONTINUE WITHOUT WISPR FLOW</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
