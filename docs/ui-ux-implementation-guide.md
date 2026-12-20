# UI/UX Implementation Guide

> **For coding agents:** Read this file first, then the phase document you've been assigned. It holds the rules every phase shares. The phase documents only hold the tasks.

**Goal:** Make Kanbeasy simpler and easier to understand, following the findings in [`ui-ux-design-review.md`](ui-ux-design-review.md).

**Approach:** Four phases, done in order: **trust → subtract → restructure → polish**. Each phase removes problems the next one would otherwise have to work around.

| Phase | Document                                                       | Theme                                                     | Branch                      |
| ----- | -------------------------------------------------------------- | --------------------------------------------------------- | --------------------------- |
| 1     | [`ui-ux-phase-1-trust-fixes.md`](ui-ux-phase-1-trust-fixes.md) | Stop users losing work; fix broken or misleading behavior | `ui-ux/phase-1-trust-fixes` |
| 2     | [`ui-ux-phase-2-subtract.md`](ui-ux-phase-2-subtract.md)       | Remove settings and chrome; better defaults               | `ui-ux/phase-2-subtract`    |
| 3     | [`ui-ux-phase-3-restructure.md`](ui-ux-phase-3-restructure.md) | One layout grid; visible menus; consistent interactions   | `ui-ux/phase-3-restructure` |
| 4     | [`ui-ux-phase-4-polish.md`](ui-ux-phase-4-polish.md)           | Consistency, contrast, and detail                         | `ui-ux/phase-4-polish`      |

---

## Before you start

1. Read [`CLAUDE.md`](../CLAUDE.md) (it includes [`agents.md`](../agents.md)). Its rules apply to everything here.
2. Read the "Consolidated Assessment" section of [`ui-ux-design-review.md`](ui-ux-design-review.md), and look at the screenshots it links. They show the current state.
3. Read your phase document end to end before changing anything.
4. Check that the previous phase is merged (its boxes are ticked and its branch is in `main`). Phases depend on each other: Phase 3 reuses the `Popover` from Phase 2, and Phase 4 assumes Phase 3's layout.
5. Run `npm run static-checks` on a clean `main` so you know the baseline is green.

## Working rules

### Branches, commits, PRs

- One branch per phase, named as in the table above, cut from `main`. One PR per phase.
- **One task = one commit.** Use Conventional Commits (`fix:`, `feat:`, `refactor:`, `test:`). Each phase document gives the type and scope to use for every task.
- Every commit adds an entry under `## [Unreleased]` in `CHANGELOG.md`, using the right heading (`### Fixed`, `### Changed`, `### Removed`, `### Features`). This is required by `CLAUDE.md`.
- No task is a breaking change in the semver sense. **Don't use `!`** in commit types; it would force a major version bump.
- Tick the task's boxes in the phase document in the same commit.

### Tests

- **Write tests in the same commit as the change.** No "tests later" commits.
- Unit and component tests live in `__tests__/` folders next to the code (for example `src/components/shared/__tests__/Modal.test.tsx`). App-level integration tests live in `src/__tests__/`. Follow this convention, which is what the repo actually does, even though `CLAUDE.md` describes adjacent `*.test.tsx` files.
- Render with `src/test/renderWithProviders.tsx` so the theme, board and clipboard providers are present.
- E2E specs live in `tests-e2e/*.spec.ts`. Seed state with the helpers in `tests-e2e/fixtures.ts` (`SeedConfig`), not by clicking through the UI.
- Prefer black-box assertions (roles, labels, visible text) over implementation details. Keep existing `data-testid`s unless a task says to rename them. When you rename one, update every spec that uses it.

### Validation

- Run `npm run static-checks` after **every** task (format, lint, knip, type-check, build, unit tests). Don't move to the next task while it's red.
- Run `npm run e2e` before opening the phase PR. All three browsers must pass.
- For UI changes, also run `npm run dev` and look at the change at **1280×800** and **390×844**, in a light theme and a dark theme.

### Persisted data and export versions

Removing, renaming or reinterpreting anything stored in IndexedDB or `localStorage`, or anything included in the export file, requires all of these:

1. Bump `version` in `src/utils/exportBoard.ts` (the `ExportData` union and the literal in `buildExportData`).
2. Accept the new version in `src/utils/importBoard.ts` (`validateExportData`), and update the "Only versions 1–N" error message.
3. Ignore removed keys when reading older versions. Never reject an older file because it contains a key we no longer use.
4. Add `src/__tests__/import-board.test.tsx` cases that import a file at the previous version and check the result.
5. Remove obsolete storage keys from the user's device on load (Phase 2 adds `LEGACY_SETTING_KEYS` for this).

Storage keys are centralized in `src/constants/storage.ts`.

### Visual regression snapshots

The baselines in `tests-e2e/visual-regression.spec.ts-snapshots/` are stale (they show v1.33.0). Don't update them mid-phase.

- At the **end of Phase 3**, regenerate them with `npm run e2e:snapshot` (or the `/snapshot` skill) and commit them as `test: regenerate visual baselines after layout restructure`.
- At the **end of Phase 4**, regenerate again.
- Generate snapshots in the same Playwright container image tag that CI uses, or they won't match in CI.

### Dependencies

Don't add dependencies. Every task here fits in a small amount of code (see `CLAUDE.md`, "Dependencies"). If you think one is unavoidable, stop and ask, giving the gzipped size and dependency count.

---

## Decision record

These were decided with the project owner. Don't reopen them; build to them.

| #   | Decision                                                                                                                                                                           | Applies in |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| D1  | **Improve List view**, don't remove it: sortable headers, keyboard-reachable rows, no redundant Type column.                                                                       | Phase 2    |
| D2  | **New boards start with no card types.** Types are opt-in from Settings. Existing users keep their preset and types. Starter cards are seeded without types.                       | Phase 2    |
| D3  | **Remove five settings:** Compact header, Accent gradient, Hold to drag, Lock column order, and the Keyboard shortcuts toggle. ⌘K is always on, with no floating "Shortcuts" pill. | Phase 2    |
| D4  | **Keep Compact card density as the default.** Add a visible cue when a title is clipped, instead of switching to "dynamic".                                                        | Phase 4    |
| D5  | **Hide Archive when it's empty.** Analytics, List and Calendar are never disabled; they open into an empty state that explains what to do.                                         | Phases 2–3 |
| D6  | **Keep inline title editing on desktop.** Clicking anywhere else on a card opens its details. One visible "⋯" menu replaces the hover-only button pill.                            | Phase 3    |
| D7  | **Primary buttons use a per-theme "on-accent" text color** that passes 4.5:1 contrast in every theme. At most one primary button per modal.                                        | Phase 4    |
| D8  | **"+ Add card" goes at the bottom** of each column, and new and pasted cards are appended.                                                                                         | Phase 3    |

## Definition of done

A task is done when:

- [ ] Every acceptance criterion in the task is met.
- [ ] Tests covering the change are added or updated, and they fail without the change.
- [ ] `npm run static-checks` passes.
- [ ] A `CHANGELOG.md` `[Unreleased]` entry is in the same commit.
- [ ] The task's boxes are ticked in the phase document.

A phase is done when every task is done, `npm run e2e` passes, the change has been checked by eye at both viewport sizes, and the PR is open with a summary of user-visible changes.

## Out of scope

- New features, including anything in `ROADMAP.md`'s "upcoming" list.
- Multi-board work (`docs/multi-board-design.md`).
- Changes to drag-and-drop collision logic beyond what a task names.
- Theme palette changes, other than adding `onAccent` in Phase 4.

If a task turns out to be wrong or impossible as written, don't improvise around it. Note the problem in the PR description, skip the task, and carry on with tasks that don't depend on it.
