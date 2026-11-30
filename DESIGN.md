---
name: NutriGhar
description: Folk paper-cutout editorial voice-first Indian nutrition companion
colors:
  parchment: "#faf2df"
  parchment-deep: "#f2e6cb"
  paper-ivory: "#fffbf2"
  ink-navy: "#0b2b4c"
  ink-body: "#1c3144"
  ink-muted: "#465768"
  teal-green: "#1b6b5c"
  teal-deep: "#134f44"
  teal-tint: "#e4f0ec"
  sage-green: "#4d875e"
  coral-red: "#e25b4a"
  coral-tint: "#fceae6"
  marigold: "#f0b23a"
  marigold-tint: "#fdf3dc"
  border-paper: "#d8ccb3"
typography:
  display:
    fontFamily: "Jost, system-ui, sans-serif"
    fontSize: "3.65rem"
    fontWeight: 800
    lineHeight: 0.96
    letterSpacing: "0.025em"
  heading:
    fontFamily: "Jost, system-ui, sans-serif"
    fontSize: "1.2rem"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "0.04em"
  body:
    fontFamily: "Karla, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  sm: "12px"
  md: "18px"
  lg: "22px"
  pill: "999px"
spacing:
  sm: "8px"
  md: "16px"
  lg: "24px"
components:
  button-primary:
    backgroundColor: "{colors.teal-green}"
    textColor: "#ffffff"
    rounded: "{rounded.pill}"
    padding: "9px 18px 9px 10px"
  button-primary-hover:
    backgroundColor: "{colors.teal-deep}"
  button-outline:
    backgroundColor: "{colors.paper-ivory}"
    textColor: "{colors.ink-navy}"
    rounded: "{rounded.pill}"
    padding: "9px 18px"
---

## Overview

NutriGhar pairs a warm, folk paper-cutout editorial craft aesthetic with a fast single-screen voice-first Indian meal logger. Inspired by layered paper goods and botanical medallions, the interface uses sun-bleached parchment, deep indigo-navy uppercase display type, botanical teal-green primary controls, and terracotta coral rosettes.

## Colors

- **Ground & Surfaces**: `#FAF2DF` warm parchment canvas with subtle paper dot grain; `#FFFBF2` crisp ivory cards; `#F2E6CB` recessed fills.
- **Primary Ink & Brand**: `#0B2B4C` deep indigo-navy for uppercase `Jost` display headings and scalloped medallion frames.
- **Primary Action**: `#1B6B5C` botanical teal-green pills with white circular icon badges (`#134F44` on hover).
- **Warm Accents**: `#E25B4A` terracotta coral for floral rosettes, dividers, protein indicators, and active mic state; `#F0B23A` marigold saffron for petal centers and follow-up clarification banners.

## Typography

- **Display & Section Titles**: Self-hosted variable `Jost` (500–800), uppercase with `+0.025em` to `+0.1em` tracking.
- **Body & Tabular Metrics**: Self-hosted variable `Karla` (400–700) with `tabular-nums` for calorie and macro counts.

## Layout

- **Top Navigation Bar**: Brand flower crest + uppercase wordmark, rosette-separated quick-jump links (`LOG MEAL`, `TODAY`, `12 FOODS`, `RECENT`), reset circle button, and voice-mode pill.
- **Hero Split**: Asymmetric two-column hero with stacked uppercase display statement on the left and a layered paper-cut Indian thali scalloped medallion (`ThaliMedallionHero`) on the right.
- **Framed 4-Pillar Strip**: Sage-bordered horizontal strip displaying Today's Calories, Remaining Goal, Protein Progress, and Meal Balance separated by coral rosettes.
- **Workspace & Recent Editorial Row**: Meal input / summary card above a two-column Recent Meals gallery (`RECENT MEALS` intro beside tactile meal cards).

## Elevation & Depth

- Soft paper shadows (`0 6px 20px rgba(11, 43, 76, 0.06)` and `0 12px 30px rgba(11, 43, 76, 0.09)`) paired with `1.5px solid #D8CCB3` card borders; SVG paper-cut layers use subtle drop shadows.

## Shapes

- Pill-shaped (`999px`) primary/outline buttons with inner circular icon medallions, `22px` rounded workspace cards, `18px` recent meal cards, and scalloped circular SVG emblems.

## Components

- `FolkFlowerMark`, `FolkRosette`, `ThaliMedallionHero` in `src/components/FolkArt.tsx`.
- `OnboardingScreen`, `MealInputSection`, `MealSummaryCard` styled in `src/index.css`.

## Do's and Don'ts

- **Do**: Keep nutrition figures in `tabular-nums`, label all nutrition values as estimates, and preserve high-contrast navy ink on parchment.
- **Don't**: Introduce overused generic fonts (`Inter`, `Plus Jakarta Sans`), gradient text, hard block offset shadows, or multi-page navigation.
