# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

People eating everyday Indian home-cooked meals (rotis, dal, rice, sabzi, idli, dosa, poha, rajma, chole, paneer, khichdi) who want quick, stress-free calorie and protein estimates without manually searching food databases.

## Product Purpose

Make Indian meal logging as natural as telling a friend what you ate: describe a meal in English, Hindi, or Hinglish → NutriGhar identifies foods and household portions → asks at most one short missing question (e.g. ghee/oil) → computes transparent nutrition estimates → saves the meal locally.

## Positioning

Built specifically around Wispr Flow natural voice dictation as the primary effortless input experience, paired with a built-in Web Speech API voice fallback and a transparent 12-food Indian household-serving dataset where numerical macros are never hallucinated by an LLM.

## Operating Context

Single-screen web app (plus first-run Wispr Flow onboarding) stored locally in `localStorage`. Supports optional server-side OpenAI extraction (`/api/analyze-meal`) with automatic Demo Mode fallback via a local Hinglish/English rule-based parser.

## Capabilities and Constraints

- No login, authentication, Supabase, payments, or multi-page routing.
- Never auto-detect Wispr Flow or invent a Wispr Flow SDK/API; rely on user selection and standard focused text input.
- Transparently label all nutrition figures as estimates based on household servings (`1 medium roti`, `1 katori`, `1 plate`).
- Maintain both Flow A (Wispr Flow) and Flow B (Built-in Voice fallback with English/Hindi selector and permission/unsupported error states).

## Brand Commitments

- Name: **NutriGhar**
- Pinned visual direction: Folk paper-cutout editorial warmth — sun-bleached parchment cream ground (`#FAF2DF`), deep indigo-navy typography (`#0B2B4C`), botanical teal-green actions (`#1B6B5C`), terracotta coral florals (`#E25B4A`), marigold saffron highlights (`#F0B23A`), and framed botanical strips inspired by the user's reference screenshot.
