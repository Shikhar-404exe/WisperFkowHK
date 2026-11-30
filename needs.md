# NutriGhar — What Is Left & What Is Required

## Status

**Done:** the server-side AI endpoint (section 2A). See the README to enable it. Tested live with a local Ollama model (`qwen3.5:9b-q4_K_M`).

**Still to do by hand (section 2B):**
- Flow A with real Wispr Flow dictation (tested with typed text only).
- Flow B with a real microphone in Chrome/Edge, in English and Hindi, including the browser permission prompt (voice states tested with a simulated recognizer).
- A test with OpenAI or OpenRouter, if either will be used for the demo.

The sections below are the original brief.

---

## Original Brief

This project started as a **clean frontend-only MVP running in Demo Mode** (all UI, onboarding, voice fallback, nutrition dataset, and local storage are built; all API/AI backend integration has been reset so you can implement it cleanly).

---

## 1. What Is Already Built

- **Wispr Flow Onboarding (`src/components/OnboardingScreen.tsx`)**:
  - First-run screen asking *"Do you already have Wispr Flow?"* with Yes/No branches, `https://wisprflow.ai/downloads` link, and `localStorage` persistence.
- **Single-Screen Nutrition Dashboard (`src/App.tsx`)**:
  - Daily calories consumed, 2,000 kcal goal, remaining calories, protein progress (75g goal), carbs/fat totals, recent meals gallery, and `"Reset demo data"`.
- **Meal Input Modes (`src/components/MealInputSection.tsx`, `src/hooks/useSpeechRecognition.ts`)**:
  - **Mode A (Wispr Flow)**: Auto-focused `"Tell me what you ate..."` textarea ready for external Wispr Flow dictation.
  - **Mode B (Built-in Voice Fallback)**: Browser `SpeechRecognition` / `webkitSpeechRecognition` mic button, `en-IN` & `hi-IN` language selector, and listening/stop/retry/permission-denied/unsupported states.
- **Clarification + Editable Results (`src/components/MealSummaryCard.tsx`)**:
  - Supports a single follow-up question in the same input box, quantity steppers, ghee/oil toggle, adding/removing foods, and saving to `localStorage` (`src/services/storage.ts`).
- **Transparent 12-Food Nutrition Dataset (`src/data/indianFoods.ts`)**:
  - Household serving estimates for: `roti`, `rice`, `dal`, `rajma`, `chole`, `aloo_gobi`, `palak_paneer`, `poha`, `idli`, `dosa`, `paneer`, `khichdi`.
- **Local Rule-Based Fallback Parser (`src/services/mealParser.ts`)**:
  - Parses English, Romanized Hinglish, and Devanagari Hindi phrases offline in Demo Mode.

---

## 2. What You Need to Build / Integrate

### A. Server-Side AI Meal Understanding Endpoint
1. **Create a backend / API route** (for example, a small Express/Node server, serverless function, or Vite server middleware) so API keys are **never exposed in frontend `VITE_*` code**.
2. **Add `.env` (gitignored)** with your chosen AI provider key (e.g., `OPENAI_API_KEY` or `OPENROUTER_API_KEY`) and model name.
3. **Connect `analyzeMeal()` in `src/services/mealParser.ts`**:
   - Currently `analyzeMeal()` calls `parseMealLocally()` directly.
   - Update it to `POST` `{ description, clarificationQuestion, clarificationAnswer }` to your backend endpoint, and fall back to `parseMealLocally()` if the server or API is unavailable.
4. **Enforce strict separation of AI vs. nutrition math**:
   - Let the LLM **only** extract structured food items mapped to the 12 canonical `FoodId` values (`roti`, `rice`, `dal`, `rajma`, `chole`, `aloo_gobi`, `palak_paneer`, `poha`, `idli`, `dosa`, `paneer`, `khichdi`), approximate `quantity`, `withGhee` boolean, a friendly `mealName`, an optional single `clarifyingQuestion`, and `unmatchedFoods`.
   - **Do not** use LLM-generated calorie/macro numbers — keep all nutrition calculations inside `calculateMealTotals()` in `src/data/indianFoods.ts`.
   - Return `analysisMode: 'ai'` when live AI succeeded so the UI badge distinguishes **Live AI** from **Demo Mode**.

### B. Required End-to-End Acceptance Tests (Before Hackathon Demo)
1. **Flow A — Wispr Flow**:
   - Open the app -> choose **"Yes, I have Wispr Flow."** -> click **"Start tracking meals"**.
   - Focus `"Tell me what you ate..."` -> dictate a meal using the installed **Wispr Flow** desktop app.
   - Submit -> answer or skip the follow-up question -> edit/confirm detected foods -> verify calorie/protein estimate -> save meal -> verify dashboard progress and recent meals update and persist across reload.
2. **Flow B — Built-in Voice**:
   - Click **Reset demo data** -> choose **"No, I don't have Wispr Flow."** -> verify **"Get Wispr Flow"** opens `https://wisprflow.ai/downloads` -> click **"Continue without Wispr Flow"**.
   - Tap **"Speak meal"** in Chrome/Edge -> test both `English (India)` and `Hindi (हिन्दी)` -> verify listening, stop, permission-denied, and retry states -> submit -> confirm foods -> save and verify dashboard updates.

### C. Recommended Checks & Optional Polish
- **Verify populated UI states in a real browser**: Visually inspect the Clarification banner, Meal Summary / Edit controls, and populated Recent Meals cards on desktop and mobile.
- **Keep scope tight**: Do not add auth, Supabase/cloud databases, payment flows, fake Wispr Flow SDK detection, or large unverified food databases unless the hackathon scope expands.
