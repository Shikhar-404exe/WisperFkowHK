# NutriGhar — Voice-First Indian Nutrition MVP

NutriGhar is a lightweight hackathon prototype built around **Wispr Flow** dictation with a built-in **Web Speech API** fallback, designed around one focused workflow:

**Describe your Indian meal -> NutriGhar understands it -> asks one missing question if needed -> estimates nutrition -> saves the meal.**

## Quick Start

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

## Analysis Modes

- **Live AI**: the browser posts the description to `/api/analyze-meal`, served by the Vite dev and preview servers (`server/`). The model only identifies foods, quantities and ghee. API keys stay on the server.
- **Demo Mode**: used automatically when AI is not configured, fails or times out. A local Hinglish, Hindi and English parser (`src/services/mealParser.ts`) does the work.

In both modes, calories and macros come only from the 12-food dataset (`src/data/indianFoods.ts`).

### Enable Live AI

Copy `.env.example` to `.env`, fill in one option (OpenAI, OpenRouter or local Ollama), and restart `npm run dev`.

A static build (`dist/` on its own) has no API route, so it runs in Demo Mode.

A local model can be slow on its first request. Analyze one sample meal before a live demo.

See [needs.md](./needs.md) for the remaining manual tests.
