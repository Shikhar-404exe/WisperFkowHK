import { useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Flame,
  HeartHandshake,
  Leaf,
  Mic,
  RotateCcw,
  Sparkles,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react';
import { FolkFlowerMark, FolkRosette, ThaliMedallionHero } from './components/FolkArt';
import { MealInputSection } from './components/MealInputSection';
import { MealSummaryCard } from './components/MealSummaryCard';
import { OnboardingScreen } from './components/OnboardingScreen';
import {
  buildMealAssumptions,
  calculateMealTotals,
  formatQuantity,
  INDIAN_FOOD_LIST,
  INDIAN_FOODS,
} from './data/indianFoods';
import { analyzeMeal } from './services/mealParser';
import {
  DEFAULT_GOALS,
  isSameLocalDay,
  loadSavedMeals,
  loadVoiceMode,
  resetAllDemoData,
  saveMealsList,
  saveVoiceMode,
} from './services/storage';
import type {
  DetectedFoodItem,
  MealAnalysisResult,
  SavedMeal,
  SpeechLanguage,
  VoiceMode,
} from './types/nutrition';

interface PendingClarification {
  originalDescription: string;
  question: string;
}

interface DraftSummary {
  originalDescription: string;
  result: MealAnalysisResult;
}

function getFriendlyGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function formatMealTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  } catch {
    return '';
  }
}

function getInitialVoiceMode(): VoiceMode | null {
  if (typeof window !== 'undefined') {
    const param = new URLSearchParams(window.location.search).get('mode');
    if (param === 'wispr' || param === 'builtin') return param;
  }
  return loadVoiceMode();
}

export function App() {
  const [voiceMode, setVoiceMode] = useState<VoiceMode | null>(getInitialVoiceMode);
  const [meals, setMeals] = useState<SavedMeal[]>(() => loadSavedMeals());
  const [language, setLanguage] = useState<SpeechLanguage>('en-IN');

  const [inputValue, setInputValue] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [showFoodCatalog, setShowFoodCatalog] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [pendingClarification, setPendingClarification] = useState<PendingClarification | null>(
    null
  );
  const [draftSummary, setDraftSummary] = useState<DraftSummary | null>(null);
  const [savedToast, setSavedToast] = useState<string | null>(null);
  const [focusTrigger, setFocusTrigger] = useState(0);
  // Bumped to discard an in-flight analysis after "Start over" or a reset.
  const analysisRun = useRef(0);

  const todaysStats = useMemo(() => {
    const todaysMeals = meals.filter((m) => isSameLocalDay(m.createdAt));
    return todaysMeals.reduce(
      (acc, meal) => ({
        calories: acc.calories + meal.totals.calories,
        protein: Math.round((acc.protein + meal.totals.protein) * 10) / 10,
        carbs: Math.round((acc.carbs + meal.totals.carbs) * 10) / 10,
        fat: Math.round((acc.fat + meal.totals.fat) * 10) / 10,
        count: acc.count + 1,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0, count: 0 }
    );
  }, [meals]);

  const remainingCalories = DEFAULT_GOALS.calories - todaysStats.calories;
  const caloriePct = Math.min(100, Math.round((todaysStats.calories / DEFAULT_GOALS.calories) * 100));
  const proteinPct = Math.min(100, Math.round((todaysStats.protein / DEFAULT_GOALS.protein) * 100));

  const scrollToSection = (id: string, focusInput = false) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (focusInput) {
      setTimeout(() => {
        document.getElementById('meal-description-input')?.focus();
      }, 220);
    }
  };

  const handleOnboardingComplete = (selectedMode: VoiceMode) => {
    saveVoiceMode(selectedMode);
    setVoiceMode(selectedMode);
    setFocusTrigger((n) => n + 1);
  };

  const handleToggleVoiceMode = () => {
    const next: VoiceMode = voiceMode === 'wispr' ? 'builtin' : 'wispr';
    saveVoiceMode(next);
    setVoiceMode(next);
    setFocusTrigger((n) => n + 1);
  };

  const cancelAnalysis = () => {
    analysisRun.current += 1;
    setIsAnalyzing(false);
  };

  const handleResetDemo = () => {
    cancelAnalysis();
    resetAllDemoData();
    setMeals([]);
    setVoiceMode(null);
    setInputValue('');
    setPendingClarification(null);
    setDraftSummary(null);
    setAnalysisError(null);
    setSavedToast(null);
    setShowFoodCatalog(false);
  };

  const runAnalysis = async (overrideAnswer?: string) => {
    const text = (overrideAnswer ?? inputValue).trim();
    if (!text) return;

    const run = ++analysisRun.current;
    setIsAnalyzing(true);
    setAnalysisError(null);
    setSavedToast(null);

    try {
      if (pendingClarification) {
        const result = await analyzeMeal({
          description: pendingClarification.originalDescription,
          clarificationQuestion: pendingClarification.question,
          clarificationAnswer: text,
        });
        if (run !== analysisRun.current) return;

        if (result.items.length === 0) {
          setAnalysisError(
            'Could not match foods from our Indian food dataset (roti, rice, dal, rajma, chole, aloo gobi, palak paneer, poha, idli, dosa, paneer, khichdi). Please edit your description.'
          );
          setPendingClarification(null);
          setInputValue(pendingClarification.originalDescription);
          return;
        }

        setDraftSummary({
          originalDescription: pendingClarification.originalDescription,
          result,
        });
        setPendingClarification(null);
        setInputValue('');
      } else {
        const result = await analyzeMeal({ description: text });
        if (run !== analysisRun.current) return;

        if (result.items.length === 0) {
          const unmatchedHint =
            result.unmatchedFoods.length > 0
              ? `Detected "${result.unmatchedFoods.join(', ')}", which is outside our 12-item Indian meal dataset. `
              : '';
          setAnalysisError(
            `${unmatchedHint}Supported foods: roti, rice, dal, rajma, chole, aloo gobi, palak paneer, poha, idli, dosa, paneer, khichdi. Try rephrasing or adding one of those foods.`
          );
          return;
        }

        if (result.clarifyingQuestion) {
          setPendingClarification({
            originalDescription: text,
            question: result.clarifyingQuestion,
          });
          setInputValue('');
          setFocusTrigger((n) => n + 1);
          return;
        }

        setDraftSummary({
          originalDescription: text,
          result,
        });
        setInputValue('');
      }
    } catch {
      if (run !== analysisRun.current) return;
      setAnalysisError('Something went wrong while analyzing your meal. Please try again.');
    } finally {
      if (run === analysisRun.current) setIsAnalyzing(false);
    }
  };

  const handleSkipClarification = async () => {
    if (!pendingClarification) return;
    await runAnalysis('no extra ghee');
  };

  const handleResetClarification = () => {
    cancelAnalysis();
    if (pendingClarification) {
      setInputValue(pendingClarification.originalDescription);
    }
    setPendingClarification(null);
    setAnalysisError(null);
    setFocusTrigger((n) => n + 1);
  };

  const handleConfirmSaveMeal = () => {
    if (!draftSummary || draftSummary.result.items.length === 0) return;

    const { originalDescription, result } = draftSummary;
    const totals = calculateMealTotals(result.items);
    const assumptions = buildMealAssumptions(result.items);

    const newMeal: SavedMeal = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      description: originalDescription,
      mealName: result.mealName.trim() || 'Indian Meal',
      items: result.items,
      totals,
      analysisMode: result.analysisMode,
      assumptions,
      createdAt: new Date().toISOString(),
    };

    const updated = [newMeal, ...meals];
    setMeals(updated);
    saveMealsList(updated);

    setDraftSummary(null);
    setPendingClarification(null);
    setInputValue('');
    setSavedToast(`Saved "${newMeal.mealName}" (${newMeal.totals.calories} kcal)`);
    setFocusTrigger((n) => n + 1);
  };

  const handleDeleteMeal = (id: string) => {
    const updated = meals.filter((m) => m.id !== id);
    setMeals(updated);
    saveMealsList(updated);
  };

  if (!voiceMode) {
    return <OnboardingScreen onComplete={handleOnboardingComplete} />;
  }

  return (
    <div className="app-shell">
      {/* Top Navigation Bar matching folk craft editorial layout */}
      <header className="top-bar">
        <div className="brand-lockup">
          <FolkFlowerMark size={36} />
          <div>
            <span className="brand-name">NUTRIGHAR</span>
            <span className="brand-tag">VOICE NUTRITION</span>
          </div>
        </div>

        <nav className="top-nav" aria-label="Workspace navigation">
          <button
            type="button"
            className="nav-link"
            onClick={() => scrollToSection('log-meal-section', true)}
          >
            LOG MEAL
          </button>
          <FolkRosette size={11} />
          <button
            type="button"
            className="nav-link"
            onClick={() => scrollToSection('today-strip')}
          >
            TODAY
          </button>
          <FolkRosette size={11} />
          <button
            type="button"
            className="nav-link"
            onClick={() => setShowFoodCatalog((prev) => !prev)}
          >
            12 FOODS
          </button>
          <FolkRosette size={11} />
          <button
            type="button"
            className="nav-link"
            onClick={() => scrollToSection('recent-meals-section')}
          >
            RECENT
          </button>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="btn-circle-icon"
            onClick={handleResetDemo}
            title="Reset demo data & return to onboarding"
            aria-label="Reset demo data"
          >
            <RotateCcw size={15} />
          </button>

          <button
            type="button"
            className="btn-folk btn-folk-primary btn-folk-nav"
            onClick={handleToggleVoiceMode}
            title="Switch between Wispr Flow and built-in voice"
          >
            <span className="btn-circle-badge">
              {voiceMode === 'wispr' ? (
                <Sparkles size={13} color="#E25B4A" />
              ) : (
                <Mic size={13} color="#1B6B5C" />
              )}
            </span>
            <span>{voiceMode === 'wispr' ? 'WISPR FLOW' : 'BUILT-IN MIC'}</span>
          </button>
        </div>
      </header>

      <main className="page-container">
        {/* Hero Split */}
        <section className="hero-split" aria-label="NutriGhar introduction">
          <div className="hero-copy">
            <h1 className="hero-display">
              NUTRITION
              <br />
              BUILT
              <br />
              IN WORDS
            </h1>

            <div className="folk-rule" aria-hidden="true">
              <span className="folk-rule-line" />
              <FolkRosette size={15} />
              <span className="folk-rule-line" />
            </div>

            <p className="hero-lead">
              Namaste, {getFriendlyGreeting().toLowerCase()}. Thoughtfully estimated Indian home
              meals, dictated naturally with Wispr Flow or built-in voice.
            </p>

            <div className="hero-cta-row">
              <button
                type="button"
                className="btn-folk btn-folk-primary"
                onClick={() => scrollToSection('log-meal-section', true)}
              >
                <span className="btn-circle-badge">
                  <FolkRosette size={14} />
                </span>
                <span>DESCRIBE MEAL</span>
              </button>

              <button
                type="button"
                className="btn-folk btn-folk-outline"
                onClick={() => setShowFoodCatalog((prev) => !prev)}
              >
                <span className="btn-circle-badge is-coral-ring">
                  <BookOpen size={13} color="#E25B4A" />
                </span>
                <span>{showFoodCatalog ? 'HIDE 12 FOODS' : 'VIEW 12 FOODS'}</span>
              </button>
            </div>
          </div>

          <ThaliMedallionHero isListening={isListening} isAnalyzing={isAnalyzing} />
        </section>

        {/* Framed 4-Pillar Daily Nutrition Strip */}
        <section id="today-strip" className="framed-pillar-strip" aria-labelledby="today-overview-heading">
          <h2 id="today-overview-heading" className="sr-only">
            Today&apos;s nutrition overview
          </h2>
          <div className="pillar-item">
            <span className="pillar-medallion" aria-hidden="true">
              <Flame size={17} />
            </span>
            <div className="pillar-content">
              <h3>TODAY&apos;S CALORIES</h3>
              <p className="pillar-metric">
                <strong>{todaysStats.calories}</strong> / {DEFAULT_GOALS.calories} kcal
              </p>
              <div className="pillar-bar" role="progressbar" aria-valuenow={caloriePct} aria-valuemin={0} aria-valuemax={100}>
                <div className="pillar-bar-fill is-teal" style={{ width: `${caloriePct}%` }} />
              </div>
            </div>
          </div>

          <FolkRosette size={13} className="pillar-divider" />

          <div className="pillar-item">
            <span className="pillar-medallion is-coral" aria-hidden="true">
              <HeartHandshake size={17} />
            </span>
            <div className="pillar-content">
              <h3>REMAINING GOAL</h3>
              <p className={`pillar-metric ${remainingCalories < 0 ? 'is-over' : ''}`}>
                <strong>{Math.abs(remainingCalories)}</strong>{' '}
                {remainingCalories >= 0 ? 'kcal left today' : 'kcal over goal'}
              </p>
              <span className="pillar-sub">Daily target {DEFAULT_GOALS.calories} kcal</span>
            </div>
          </div>

          <FolkRosette size={13} className="pillar-divider" />

          <div className="pillar-item">
            <span className="pillar-medallion is-gold" aria-hidden="true">
              <Leaf size={17} />
            </span>
            <div className="pillar-content">
              <h3>PROTEIN PROGRESS</h3>
              <p className="pillar-metric">
                <strong>{todaysStats.protein}g</strong> / {DEFAULT_GOALS.protein}g
              </p>
              <div className="pillar-bar" role="progressbar" aria-valuenow={proteinPct} aria-valuemin={0} aria-valuemax={100}>
                <div className="pillar-bar-fill is-coral" style={{ width: `${proteinPct}%` }} />
              </div>
            </div>
          </div>

          <FolkRosette size={13} className="pillar-divider" />

          <div className="pillar-item">
            <span className="pillar-medallion is-navy" aria-hidden="true">
              <UtensilsCrossed size={16} />
            </span>
            <div className="pillar-content">
              <h3>MEAL BALANCE</h3>
              <p className="pillar-metric">
                <strong>{todaysStats.carbs}g</strong> C · <strong>{todaysStats.fat}g</strong> F
              </p>
              <span className="pillar-sub">
                {todaysStats.count} {todaysStats.count === 1 ? 'meal' : 'meals'} logged today
              </span>
            </div>
          </div>
        </section>

        {/* Optional Toggleable 12-Food Dataset Reference */}
        {showFoodCatalog && (
          <section className="paper-card catalog-drawer" aria-label="Supported 12 Indian foods">
            <div className="catalog-header">
              <h2>TRANSPARENT HOUSEHOLD DATASET (12 INDIAN FOODS)</h2>
              <button
                type="button"
                className="text-link"
                onClick={() => setShowFoodCatalog(false)}
              >
                Close
              </button>
            </div>
            <div className="catalog-grid">
              {INDIAN_FOOD_LIST.map((food) => (
                <div key={food.id} className="catalog-chip">
                  <div className="catalog-chip-top">
                    <strong>{food.name}</strong>
                    <span>{food.calories} kcal</span>
                  </div>
                  <small>
                    {food.servingLabel} ({food.servingGrams}) · P {food.protein}g
                  </small>
                </div>
              ))}
            </div>
          </section>
        )}

        {savedToast && (
          <div className="toast-success" role="status">
            <CheckCircle2 size={17} />
            <span>{savedToast}</span>
          </div>
        )}

        {/* Main Interactive Studio */}
        {draftSummary ? (
          <MealSummaryCard
            mealName={draftSummary.result.mealName}
            originalDescription={draftSummary.originalDescription}
            items={draftSummary.result.items}
            analysisMode={draftSummary.result.analysisMode}
            statusNote={draftSummary.result.statusNote}
            unmatchedFoods={draftSummary.result.unmatchedFoods}
            onChangeMealName={(name) =>
              setDraftSummary((prev) =>
                prev ? { ...prev, result: { ...prev.result, mealName: name } } : null
              )
            }
            onChangeItems={(nextItems: DetectedFoodItem[]) =>
              setDraftSummary((prev) =>
                prev ? { ...prev, result: { ...prev.result, items: nextItems } } : null
              )
            }
            onEditDescription={() => {
              setInputValue(draftSummary.originalDescription);
              setDraftSummary(null);
              setFocusTrigger((n) => n + 1);
            }}
            onConfirmSave={handleConfirmSaveMeal}
            onDiscard={() => {
              setDraftSummary(null);
              setFocusTrigger((n) => n + 1);
            }}
          />
        ) : (
          <MealInputSection
            voiceMode={voiceMode}
            language={language}
            onLanguageChange={setLanguage}
            inputValue={inputValue}
            onInputChange={setInputValue}
            onAppendInput={(chunk) =>
              setInputValue((prev) => {
                const trimmed = prev.trim();
                return trimmed ? `${trimmed} ${chunk}` : chunk;
              })
            }
            onSubmit={runAnalysis}
            onSkipClarification={handleSkipClarification}
            onResetClarification={handleResetClarification}
            pendingClarification={pendingClarification}
            isAnalyzing={isAnalyzing}
            errorMessage={analysisError}
            focusTrigger={focusTrigger}
            onListeningChange={setIsListening}
          />
        )}

        {/* Recent Meals Editorial Row */}
        <section
          id="recent-meals-section"
          className="recent-editorial-section"
          aria-labelledby="recent-meals-heading"
        >
          <div className="recent-intro">
            <h2 id="recent-meals-heading" className="recent-heading">
              RECENT MEALS
            </h2>
            <div className="folk-rule is-compact" aria-hidden="true">
              <span className="folk-rule-line" />
              <FolkRosette size={13} />
              <span className="folk-rule-line" />
            </div>
            <p className="recent-subcopy">
              Freshly logged home meals, saved locally in your browser.
            </p>
            <button
              type="button"
              className="btn-reset-text"
              onClick={handleResetDemo}
            >
              <RotateCcw size={13} />
              Reset demo data
            </button>
          </div>

          <div className="recent-cards-area">
            {meals.length === 0 ? (
              <div className="paper-card empty-meals">
                <FolkFlowerMark size={38} />
                <p>
                  No meals logged yet today. Dictate or type your last meal above to see an instant
                  nutrition estimate.
                </p>
              </div>
            ) : (
              <ul className="recent-cards-grid">
                {meals.map((meal) => (
                  <li key={meal.id} className="recent-meal-card">
                    <div className="recent-card-top">
                      <span
                        className={`corner-pill ${meal.analysisMode === 'ai' ? 'is-ai' : 'is-demo'}`}
                      >
                        {meal.analysisMode === 'ai' ? 'AI' : 'DEMO'}
                      </span>
                      <span className="recent-time">{formatMealTime(meal.createdAt)}</span>
                      <button
                        type="button"
                        className="btn-delete-meal"
                        onClick={() => handleDeleteMeal(meal.id)}
                        aria-label={`Delete ${meal.mealName}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <h3 className="recent-card-title">{meal.mealName}</h3>
                    <p className="recent-desc">&ldquo;{meal.description}&rdquo;</p>

                    <div className="recent-card-calories">
                      <strong>{meal.totals.calories} kcal</strong>
                      <span>
                        P {meal.totals.protein}g · C {meal.totals.carbs}g · F {meal.totals.fat}g
                      </span>
                    </div>

                    <div className="recent-food-pills">
                      {meal.items.map((item, idx) => (
                        <span key={`${meal.id}-${item.foodId}-${idx}`} className="food-pill">
                          {formatQuantity(item.quantity)} {INDIAN_FOODS[item.foodId].name}
                          {item.withGhee ? ' (+ghee)' : ''}
                        </span>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
