# Mizan — Algerian BAC & Lycée English Writing Coach

An AI-powered English **Written Expression** evaluator and writing coach tailored for Algerian secondary school (**Lycée: `1AS`, `2AS`, `3AS` BAC**) students across all official academic streams.

Instead of rewriting essays for students, Mizan grades drafts against official `/5` or `/6` rubric criteria, highlights specific mistakes inline, and suggests level-appropriate upgrades with **English + Algerian Darja (RTL)** explanations.

---

## Features

* **Year & Stream Calibration:**
  * **`1AS`:** Common Core Sciences (`/5`) & Common Core Letters (`/6`).
  * **`2AS` & `3AS (BAC)`:** Scientific & Technical (`/5`), Management & Economics (`/5`), Literature & Philosophy (`/6`), and Foreign Languages (`/6`).
* **Official Rubric Scorecard & Score Climbing:**
  * Grades **Relevance**, **Coherence**, **Language**, and **Vocabulary** in `0.25`-point increments.
  * Tracks score deltas (`+0.50`, etc.) and previous teacher remarks when re-evaluating revised drafts.
* **Context-Aware Upgrades & Punctuation Fixes:**
  * Flags grammar, context/collocation vocabulary (`CEFR A2–B1` realistic level), coherence, spelling, and punctuation mistakes—without forcing upgrades on already-correct phrasing.
  * One-click **Apply**, **Ignore / Restore**, and clickable **Recommended Linkers** insertion.
* **Photo Upload & Clipboard Paste OCR:**
  * Upload/snap a photo of a handwritten copybook or press `Ctrl+V` / `Cmd+V` to paste a screenshot; transcribed verbatim using Gemini Vision (with Claude Haiku fallback).
* **Rate Limiting, Student Trial Keys & Admin Console (`/admin`):**
  * Public visitors are capped at **10 evaluations/day** via Upstash Redis.
  * Owners can sign in at `/admin` using `ADMIN_BYPASS_KEY` to unlock **Unlimited Mode** and manage student trial keys (`BAC-XXXX` or custom keys).
  * Each trial key is bound **1-to-1** to a student email, activates directly, and triggers in-app activation alerts (plus optional email notifications).
* **Light & Dark Mode, Bilingual UI (`/ar`) & Flexible Exam Topics:**
  * Supports full **English (LTR)** at `/` and **Arabic (RTL)** at `/ar`, plus automatic system light/dark mode with a persistent header toggle across `/`, `/ar`, and `/admin`.
  * Starts with a blank **Exam Topic** selector so students can choose from 62 curriculum prompts (`1AS`–`3AS`) or paste/scan their own custom exam prompt.
* **Student Feedback & Two-Way Replies:**
  * Visitors and signed-in trial students can submit categorized feedback (`Suggestion`, `Bug`, `Like it`, `Other`) with optional star ratings.
  * Teachers can reply directly from `/admin`—delivering email replies to visitors and both email + in-app **My Replies** threads (with unread badges and student follow-up replies) to signed-in trial students.

---

## Tech Stack

* **Framework:** Next.js 16 (App Router) + React 19 + TypeScript
* **Styling & UI:** Tailwind CSS v4 + Lucide Icons + Sonner
* **AI:** Vercel AI SDK (`ai`, `@ai-sdk/google`, `@ai-sdk/anthropic`, `@ai-sdk/react`)
  * Default: `gemini-3.1-flash-lite`
  * Optional / Fallback: `claude-sonnet-5-5` & `claude-haiku-5-5`
* **Validation:** `zod`
* **Rate Limiting & Trial Store:** Upstash Redis (`@upstash/redis`, `@upstash/ratelimit`)
* **Email (Optional):** `nodemailer` (Gmail SMTP / App Password)

---

## Scripts

* `npm run dev` — Start Next.js dev server (`--webpack`)
* `npm run typecheck` — Run TypeScript check (`tsc --noEmit`)
* `npm run build` — Build for production (`next build --webpack`)
* `npm run start` — Serve the production build
