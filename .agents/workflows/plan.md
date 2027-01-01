# Plan Workflow

Analyze the requested task and write a step-by-step plan into `task.md` **without modifying any application source code**.

## Rules

1. **Read-only analysis:** Do not create, edit, or delete any files under `backend/src/`, `frontend/app/`, `frontend/server/`, or tests. Only write/update `task.md` in the project root.
2. **Respect token-saving rules:** Never scan `node_modules/`, `.next/`, `.nuxt/`, `.output/`, `dist/`, `build/`, `.cache/`, `.git/`, media asset folders, or lockfiles. Use targeted search (grep) before reading files.
3. **Stay concise:** Keep `task.md` scannable and focused on actionable steps.

## Steps

1. **Clarify goal:** Restate the user's objective and any constraints or acceptance criteria in 2–3 lines.
2. **Inspect relevant files:** Locate only the files, routes, components, or tests directly tied to the task using targeted search.
3. **Identify impacts & risks:** Note affected files across `backend/` and `frontend/`, required env/DB changes, or breaking changes.
4. **Write `task.md`:** Structure the file with:
   - **Goal** — concise summary.
   - **Files to Change** — bullet list of exact paths and brief reason.
   - **Step-by-Step Plan** — numbered checklist (`- [ ]`) in execution order.
   - **Verification** — specific commands or test files to run (e.g., `node --test tests/<file>.test.mjs`).
   - **Open Questions** — any ambiguities needing user confirmation before coding.
5. **Stop and ask for approval:** Briefly tell the user `task.md` is ready and wait for confirmation before making any code edits.
