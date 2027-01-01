# AGENTS.md

Shared operating guide for Codex and Antigravity working on **GKII Jajar**.

## Project Overview

- **Project:** GKII Jajar (monorepo with separate `backend/` and `frontend/` apps plus `docs/`).
- **Backend (`backend/`):** Express 5 (`express`), TypeScript 7 (`typescript`, `tsx`), PostgreSQL (`pg`), JWT auth (`jsonwebtoken`, `bcryptjs`), `cors`, `dotenv`. Node built-in test runner (`node --test`).
- **Frontend (`frontend/`):** Nuxt 4 (`nuxt`), Vue 3 (`vue`), Vue Router 5 (`vue-router`), Bootstrap 5 + Bootstrap Vue Next (`@bootstrap-vue-next/nuxt`). Node built-in test runner (`node --test`).

## Folder Summary

- `backend/` — Express API server (`src/`, `tests/`, `docs/`, `tsconfig.json`, `package.json`).
- `frontend/` — Nuxt 4 web app (`app/`, `server/`, `public/`, `tests/`, `nuxt.config.ts`, `tsconfig.json`, `package.json`).
- `docs/` — Project documentation, design system specs, audits, and MVP notes.
- `.agents/workflows/` — Shared agent workflows (e.g., `plan.md`).

## Common Commands

Run from the respective app directory (`backend/` or `frontend/`):

- **Backend:**
  - `npm run dev` — Start API in watch mode (`tsx watch src/server.ts`)
  - `npm run build` — Type-check and compile (`tsc -p tsconfig.json`)
  - `npm test` — Run tests (`node --test tests/*.test.mjs`)
  - `npm run db:migrate` — Run database migrations
  - `npm run db:seed:admin` — Seed admin user
- **Frontend:**
  - `npm run dev` — Start Nuxt dev server
  - `npm run build` — Build production bundle (`nuxt build`)
  - `npm run generate` — Static generate (`nuxt generate`)
  - `npm test` — Run tests (`node --test tests/*.test.mjs`)

Note: Neither package defines a dedicated `lint` script in `package.json`.

## Strict Token-Saving Rules

1. **Never scan heavy/generated directories or lockfiles:** Do not read, list recursively, or search inside `node_modules/`, `.next/`, `.nuxt/`, `.output/`, `.nitro/`, `.data/`, `dist/`, `build/`, `.cache/`, `.git/`, media asset folders, or `package-lock.json` / `skills-lock.json`.
2. **Search before reading:** Always run targeted search (grep) to locate relevant files and line ranges before reading full files.
3. **Minimal diffs only:** Edit only the lines required for the task. Preserve existing style and formatting.
4. **Stay in scope:** Do not refactor, rename, or clean up code outside the user's explicit request.
5. **No speculative edits:** Read the exact target file snippet before editing. Never modify `.env` or secrets.
6. **Skip `docs/` by default:** Do not read files inside `docs/` unless explicitly requested.
7. **UI design source:** For UI/CSS work, read `.agents/design-tokens.md` only. Do not read `docs/design.md`, `design-system.json`, or `pages.json` unless explicitly asked.
8. **Stitch and reference designs:** Treat approved Stitch screens, screenshots, and design audits as visual references. Extract layout, spacing, typography, color, hierarchy, and responsive behavior while preserving existing routes, API data, permissions, business rules, and feature names.
9. **Targeted context:** Do not repeat a repository-wide audit after a follow-up. Reuse the files and findings from the previous step unless the user changes scope or a new error requires investigation.

## Token-Efficient Workflow

- Split substantial work into separate phases: audit, implementation, and verification.
- In each prompt, define the exact app, route, and files in scope. Do not combine broad audit, implementation, cleanup, and browser review unless explicitly required.
- Search first, then read only the relevant snippets. Avoid opening the same file again when the previous result is still valid.
- Run the smallest relevant check. A CSS-only change does not require unrelated backend tests or a full repository build.
- Use browser screenshots only for visual verification and only at the affected desktop/mobile breakpoints.
- For follow-ups, state: `Lanjutkan dari hasil terakhir. Jangan audit ulang repo. Fokus pada <scope>.` 
- Summarize findings and blockers briefly; do not paste large generated output into the conversation.

## Safe Cleanup

- Never delete `.env`, source code, documentation, database files, or user assets as cleanup.
- Generated folders and ignored files may be removed only when they are confirmed disposable and are not tracked by Git.
- Before deleting a candidate, check `git status`, `git ls-files`, `.gitignore`, and references from scripts/configuration.
- Report cleanup candidates before removal when their purpose is uncertain.

## Browser Verification

For UI changes, verify the affected route in a real browser at desktop and mobile widths. Check visual hierarchy, responsive layout, navigation and drawer behavior, loading/empty/error states, console errors, route links, and existing interactions. Do not treat a successful build as visual verification.

## Security and Secrets

- Never print, commit, or copy values from `.env`, access tokens, passwords, private keys, or database credentials.
- Use `.env.example` to document required variable names without real values.
- Do not weaken authentication, authorization, CORS, validation, or rate limits to make a check pass.

## API and Database Changes

- Treat existing routes, request/response shapes, auth rules, and database fields as contracts.
- Before changing an endpoint or field, search for its callers in both frontend and backend.
- Keep API, implementation, tests, and documentation consistent when behavior changes.
- Do not run migrations, seed commands, or destructive database operations unless explicitly requested.

## Git and Completion Rules

- Do not reset, rebase, force-push, or discard user changes without explicit instruction.
- Review `git status` and the targeted diff before reporting completion.
- A task is complete only when the requested behavior is implemented, relevant checks pass, and known limitations are reported.
- Final reports should list changed files, verification performed, remaining issues, and any manual browser check still needed.

## Execution Workflow

1. **Plan-First:** For any change affecting **more than 1 file**, output a concise **3–5 bullet plan** and wait for user approval before editing any files. (Use `.agents/workflows/plan.md` when asked to write a full plan to `task.md`.)
2. **Targeted verification:** Run build/tests only on the relevant app or specific test file(s) (e.g., `node --test tests/<file>.test.mjs`) rather than running unrelated suites.
3. **Two-strike stop rule:** If the **same error occurs twice in a row**, stop immediately, summarize the error and what was tried, and ask the user for guidance.
4. **Concise reporting:** After finishing, briefly list which files were created/updated and what verification was run.
5. **New session reminder:** After completing a major task, remind the user to start a new session to keep context clean and token usage low.
