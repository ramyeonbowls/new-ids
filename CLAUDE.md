# CLAUDE.md

Claude Code instructions for **New IDS**.

## Read First (Only What's Affected)
- Backend: `BACKEND-AGENTS.md`
- Frontend: `FRONTEND-AGENTS.md`
- UI / Design: `DESIGN.md`
- Read other docs under `docs/` only when needed for the task.

## Rules
- Follow existing architecture, folder structure, conventions, patterns, and reusable utilities; never invent conventions or add unrequested dependencies, abstractions, or folder structures.
- Keep changes minimal: preserve existing business logic, fields, validations, permissions, and behavior unless explicitly requested.
- Do not refactor or reformat unrelated code.
- Search targeted paths/symbols first; avoid scanning the whole repo or reading lockfiles, `vendor/`, or `node_modules/`.
- Ask before choosing an approach when requirements are unclear; flag destructive DB or API contract impacts before editing.

## Verification & Safety
- Inspect affected code before editing and keep changes consistent with surrounding code.
- Run the narrowest relevant existing tests/checks when practical; never claim tests passed unless actually run.
- Do not overwrite or discard unrelated user changes.
- Do not commit or push unless explicitly requested.

## Completion Report
Briefly report:
- What changed.
- Which files were affected.
- Which tests or checks were run (and results).
- Any remaining issues.