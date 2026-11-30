# NutriGhar — Voice-First Indian Nutrition Companion

NutriGhar is a lightweight hackathon prototype built around **Wispr Flow** dictation with a built-in **Web Speech API** (`en-IN` / `hi-IN`) fallback, designed around one focused workflow:

**Describe your Indian meal -> NutriGhar understands it -> asks one missing question if needed -> estimates nutrition -> saves the meal locally.**

## Live Website

- **Deployed App:** https://gen-lang-client-0964083544.web.app

*(Hosted as a static build on Firebase Hosting, so it runs in **Demo Mode** using the built-in Hinglish, Hindi, and English parser with browser `localStorage` persistence and zero API keys required.)*

## Quick Start (Local)

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

To build and preview the production bundle locally:

```bash
npm run build
npm run preview
```

## Analysis Modes

- **Live AI**: The browser posts the meal description to `/api/analyze-meal`, served by the Vite dev and preview servers (`server/`). The model only extracts foods, quantities, and ghee/oil usage; API keys stay on the server.
- **Demo Mode**: Used automatically when AI is not configured, fails, or times out, as well as on static deployments (`dist/`). A local Hinglish, Hindi, and English parser (`src/services/mealParser.ts`) handles extraction offline in the browser.

In both modes, calories and macros come strictly from the 12-food Indian household dataset (`src/data/indianFoods.ts`).

### Enable Live AI Locally

Copy `.env.example` to `.env`, fill in one option (OpenAI, OpenRouter, or local Ollama), and restart `npm run dev`.

> Note: A local Ollama model can be slow on its first request — analyze one sample meal before a live demo.
