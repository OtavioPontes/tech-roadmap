---
name: publish-lesson
description: Publish one or more lessons made by the `lesson` skill on otaviopontes.com (the tech-roadmap project), in Portuguese and English, at /lessons/<slug> and on the matching roadmap topic page, with a step-by-step player when the lesson walks through a flow.
disable-model-invocation: true
argument-hint: "<lesson slug(s) or path(s) to lesson.html> [--topic <roadmap-topic-slug>]"
---

Publishes a `lesson.html` from the `lesson` skill on the personal site, in Portuguese and English. The site is this repository (Next.js 16 + Tailwind 4, deployed by Cloudflare Workers Builds on every push to `master`, remote `github.com/OtavioPontes/tech-roadmap`). Read its `README.md` and `AGENTS.md` before touching code.

How lessons appear on the site:
- Each lesson has one source HTML per language, as the `lesson` skill writes it (light theme, self-contained): `content/lessons/<slug>.pt.html` and `content/lessons/<slug>.en.html`.
- `scripts/build-lessons.mjs` runs before `dev` and `build`. It scopes the lesson's CSS under `.lesson`, swaps every colour for a `--lc-<hex>` variable that holds its pair in the site's dark palette (the `DARK` map) by default and the original colour when the site is in light mode (`.light` on `<html>`), uses the site's fonts, and writes `src/data/lessons-content.ts` (generated, never edit by hand).
- `src/views/lesson.tsx` renders the lesson inside the site layout (header, footer, breadcrumb to the lessons list and the topic) at `/lessons/<slug>` (PT) and `/en/lessons/<slug>` (EN). A language without its file falls back to PT with a notice. Inline `<script>`s run after mount (Check answers, simulators).
- A lesson can also have a **player**: an animated diagram with narration, stepped with ← → R Space, that takes the place of the opening map (the first `<figure>` before the first `<section>`); the article continues below it. Its script lives in `src/data/players/<slug>.ts`.
- `src/data/lessons.ts` lists the lessons, most recent first. Each entry feeds `/lessons`, `/en/lessons`, and the "Lições"/"Lessons" block on the topic page named by `topic`.

## Steps

1. **Find the lesson.** The argument is a slug or a path. Look for `lessons/<slug>/lesson.html` at the repository root, where the `lesson` skill writes its drafts. If it is not there, ask the user for the file. Read the whole file: publishing puts it on a public site. Stop and ask if it holds anything private (names of real clients, internal code, credentials, a company's internal data). Done when you have read every lesson to publish.

2. **Copy.** Copy the file to `content/lessons/<slug>.<lang>.html`, `<lang>` being the language it is written in (`pt` or `en`). Copy only `lesson.html`: never `.impeccable/`, `script.json` or other working files. If the lesson has `video.mp4`/`poster.jpg` from `video-lesson`, ask before adding them, because they make the repository heavier. Done when `content/lessons/` has the file.

3. **Translate.** Write the other language's file, `content/lessons/<slug>.<other>.html`. Keep the `<head>`, the `<style>` and every SVG coordinate, colour, id and class identical; translate only text: `<title>`, `<html lang>`, headings, paragraphs, table cells, SVG `<text>`, `aria-label`s, terms, Check questions, answers and explanations, source descriptions, and user-facing strings inside `<script>`. Translate the example's names and values naturally (an API path, a product, a currency) but keep the numbers so the arithmetic still holds. Keep links as they are and mark a source that is in another language ("video in Portuguese"). Bash heredocs break on the apostrophes in prose: write the body with the file tool. A translated SVG label longer than the original may overflow its box: check it in step 7. Done when both files exist with the same number of `<section>` and `<svg>`.

4. **Player.** Decide whether the lesson gets a player. It fits when the lesson follows something moving between components while state changes (a request crossing services, a queue filling, a bucket draining); a lesson that compares concepts or reads code line by line keeps its static map. Tell the user your call and its reason in one line.
   To build one, write `src/data/players/<slug>.ts` and register it in `src/data/players/index.ts`. `types.ts` there defines the script; `saga-pattern.ts` and `rate-limit.ts` are the models, so read both first:
   - 8–10 steps that retell the lesson with its own scenario, names and numbers, in its arc: scenario → what breaks → why → the name → the fix → recap. Each step has a short label for the step bar, a title, 1–3 sentences (`code` in backticks) and, at the turning points, a key idea.
   - Up to ~6 nodes on a 720×405 viewBox, plus a `compact` layout at 380×405 for phones, arranged so every label stays readable at 375px.
   - 4 metrics holding the state the lesson is about (stock, balance, queue, tokens), changing as each step settles.
   - Packets named after the lesson's own messages; `parallel` for traffic that arrives at once; tones by meaning: `go` request, `back` reply or compensation, `fail` error, `ok` success, `warn` attention.
   - Portuguese and English side by side in the same file, translated as in step 3.
   `src/components/lesson-player.tsx` already gives every script the site's palette in both themes, layout, keyboard and reduced motion, so a new lesson is a new script. Extend the component only for something the script cannot express, keeping the existing players working. Done when the script type-checks and the user knows whether the lesson has a player.

5. **Register.** Add an entry at the top of the array in `src/data/lessons.ts`:
   - `slug`: the file name without `.<lang>.html`;
   - `title` / `summary`, `{ pt, en }`: each language's `<h1>` and promise sentence (`.promise`), shortened to fit a card;
   - `topic`: the `slug` of the closest topic in `src/data/roadmap.ts` (use `--topic` if given). If no topic fits, leave `topic` out and say so;
   - `date`: today, `YYYY-MM-DD`.
   If the slug already exists, update the entry instead of duplicating it. Done when the entry is in place.

6. **Convert.** Run `node scripts/build-lessons.mjs`. It prints each slug with its languages (`saga-pattern (en/pt)`). If it warns `cores sem par escuro`, add each listed colour to `DARK` with a pair from the site palette in `src/app/globals.css` (backgrounds → `#1D1F2B`/`#24273A`, ink → `#FAFAFA`/`#D7DAE6`, accents → the site's lighter blue, green, pink or purple) and run it again. Done when every lesson shows both languages and there is no warning.

7. **Check.** Run `npx tsc --noEmit`, `npm run lint` and `npm run build`, all green (`tsc` complains about `PageProps` for a new route until the first build regenerates the types). Run `npx next start -p 3123` in the background and open in the session's browser `/lessons`, `/lessons/<slug>`, `/en/lessons/<slug>` and `/topicos/<topic>`. On both lesson pages, look at every diagram in both themes via the header toggle (text readable on the background, no colour left light in dark mode, no label overflowing its box) and click one Check answer and any interactive element. With a player, step through every step at desktop width and at 375px (`resize_window` mobile): packets travel and disappear on arrival, labels and notes stay inside the diagram, metrics change, and ← → R Space work. If the session has no browser, say the visual check was skipped. Stop the server afterwards, including the child process that keeps port 3123 (Windows: `netstat -ano | findstr :3123`, then `taskkill /PID <pid> /F`; Linux/macOS: `kill $(lsof -ti :3123)`). Done when every page shows the lesson in its language and the interactions, player included, work.

8. **Publish.** Show the user what will go up (files and entries) and ask before committing and pushing: the push to `master` publishes the site. With their yes, commit in the project's style (`feat: add <slug> lesson`, Conventional Commits) and push. The deploy appears as the `Workers Builds: tech-roadmap` check on the commit (`gh api repos/OtavioPontes/tech-roadmap/commits/<sha>/check-runs`); wait for it in the background with one `until` loop, not repeated polling. Done when the check succeeds and you have given the user the links `https://otaviopontes.com/lessons/<slug>` and `https://otaviopontes.com/en/lessons/<slug>`.
