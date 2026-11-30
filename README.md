# NutriGhar — Voice-First Indian Nutrition MVP

NutriGhar is a lightweight hackathon prototype built around **Wispr Flow** dictation with a built-in **Web Speech API** fallback, designed around one focused workflow:

**Describe your Indian meal -> NutriGhar understands it -> asks one missing question if needed -> estimates nutrition -> saves the meal.**

## Quick Start

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

## Current Mode

Right now the app runs purely on the frontend in **Demo Mode** using a built-in rule-based Hinglish, Hindi, and English parser (`src/services/mealParser.ts`) and a transparent 12-food Indian household-serving dataset (`src/data/indianFoods.ts`).

See [needs.md](./needs.md) for what is left to integrate and test.
