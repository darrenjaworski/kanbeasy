# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Features

- Added a "⋯" menu to the header for Analytics and Archive. Archive appears only when it has cards and is labelled with the count; no header control is ever disabled.
- Analytics now shows an empty state that explains what to do when there are no cards, instead of an empty metrics table.
- List view is sortable by #, Title, Due date, Column and Created, with `aria-sort` state and ▲/▼ indicators; every row is a keyboard-operable button.
- The List view's redundant Type column is gone (the # badge already shows the type), and the card table has a single border.
- Added a polite live-region toast system with guarded Undo actions for archiving cards, removing columns, clearing the board, and importing board data.
- Board columns: the Add column control is a slim strip after the last column, so three columns fit at 1280px. An empty board still shows a large "Add your first column" box.
- On mobile, a search button sits in the top bar beside the menu button, so search takes one tap. It opens a full-width search field with Cancel, which clears the query and closes the row. Search is no longer inside the mobile menu.

### Removed

- Removed the Compact header, Accent gradient, Hold to drag, Lock column order, and Keyboard shortcuts settings. ⌘K / Ctrl+K now always opens the command palette, and there is no floating "Shortcuts" pill.

### Changed

- The header and every view (board, List, Calendar) now share one page container: the same left and right edges at desktop widths, with no max-width. Switching views no longer makes the content jump.
- Board exports are now version 11 and no longer include the removed Compact header setting. Exports v1–v10 still import; a `compactHeader` value in a v8–v10 file is ignored.
- Removed the five settings keys from `localStorage` on load so they don't linger on returning users' devices.
- New and pasted cards are added at the bottom of their column, and the add row sits below the cards. The label stays "+ Add card"; Paste is a small secondary button beside it, with a tooltip showing the copied card title.
- Card and column actions are visible instead of hover-only. Each card has a drag grip and a "⋯" menu (Open details, Copy card, Archive card). Each column has a grip, title, card count and a "⋯" menu (Rename column, Remove column). The count badge sits inline and no longer slides when controls appear. Touch targets for the menus are at least 44px.
- On desktop, clicking a card outside its title opens its details. The title still edits in place, and a drag doesn't open details. The card type badge is a button, so keyboard users can open details with Enter.
- List and Calendar views are always available, so the toggles are never disabled. Their empty states say what to do and offer a "Go to board" button. The command palette no longer hides the List, Calendar and Analytics commands when there are no cards or due dates.
- The mobile search button is named "Search cards", the same as the search field, instead of "Open search".

### Fixed

- Replaced the misleading Analytics modal disclaimer with a concise description and switched metric labels and table headings to sentence case without CSS uppercase.
- Command palette now opens Settings, Analytics, and Archive via lifted modal state instead of querying and clicking header buttons, and hides "Open archive" when the archive is empty.
- Switching the card type preset to "Custom" now preserves existing card types and opens the type editor automatically instead of wiping all types.
- Persistent storage in Settings → Data now explains the status ("Storage: protected", or why data may be cleared) and offers a "Keep my data" button that calls `navigator.storage.persist()`.
- Starter card due dates and export file names now use local calendar dates (`toLocalDateString`) instead of UTC slices, so they don't land a day off in negative-offset timezones.
- Settings → Data clear actions ("Clear board data", "Clear settings", and "Clear all data") now require confirmation via a dialog before wiping data.
- Pressing Escape while editing a card's title or description now reverts the edit without closing the card detail modal; stacked modals now close only the topmost modal on Escape, and open modals trap keyboard focus and restore it on close.
- CI: React Doctor now runs the pinned 0.9.23 CLI directly instead of the community action — the action expects a schemaVersion 1 report while 0.9.x emits 3, so it always failed its report check before gating. The check now fails only on error-level findings in changed files.
- Removed an unused `undoBtn` from the e2e "undo deleting a card" test, which failed lint.
- Undoing "Clear board" (or "Clear all") no longer leaves the card counter at 1, which made new cards reuse existing numbers. The counter now always stays above every card number on the board and in the archive.
- An undo toast that goes stale (because the board changed again) now closes only itself, instead of whatever toast is showing; previously it could instantly hide a newer toast such as "Board imported". Toasts now return an id from `show()`, and `dismiss(id)` is scoped to that toast.
- The "Clear all data" confirmation no longer claims nothing can be undone (⌘Z restores the board); it now says settings can't be restored.
- Clarified in the React Doctor workflow that its CLI version is pinned by hand and must be kept in step with the `react-doctor` devDependency.
- Modal titles now get a unique `aria-labelledby` id from `useId()` instead of one derived from the title text, which collided when two modals shared a title and produced ids like `clear-all-data?-title`.
- Toasts now render above modals. Previously the "Board cleared" and "Board imported" toasts appeared behind the Settings backdrop, where their Undo button couldn't be clicked.
- Columns can be reordered by dragging their handle again. Removing hold-to-drag had also removed the drag listeners, so column drag silently stopped working.
- Card titles that change while the card is open in another view are synced into the card's text field without a render-time ref write, which React Doctor flagged as an error in CI.
- Tab from the last control in a modal now reaches an open toast's Undo. The toast region sits before modals in the DOM, so the trap relied on the browser's next-in-document order and focus left the page instead. The trap now moves focus itself on every Tab, and with stacked dialogs only the topmost one responds.
- The header's More menu kept stale entries after closing, so reopening it left focus nowhere and arrow keys stopped wrapping. Items are now read from the rendered menu. Tab closes the menu and returns focus to More, and closing Analytics or Archive opened from the menu returns focus to More instead of `<body>`.
- Popovers no longer call `onClose` twice per outside click (they listened to both `pointerdown` and `mousedown`), and only Escape moves focus back to the anchor, so a menu choice that opens a modal can't pull focus back out of it. `onClose` is read through `useEffectEvent`, so the document listeners no longer re-subscribe on every render.
- The header's More button now shows a "⋯" icon instead of a document icon. The old `MoreIcon` was Material's "description" icon, so it is renamed `CardDetailsIcon` for the card details button and modal, which keep it.
- The More menu and the card type filter popover now have a solid surface with a border and shadow (new `tc.popover` token) instead of translucent glass that let the board show through.
- The More tooltip no longer peeks out from under the open menu; it is hidden while the menu is open.
- Opening a modal no longer shows the "Close" tooltip and focus ring straight away. The focus trap now focuses the dialog itself on open (the first Tab moves to the close button), and tooltips appear on hover or keyboard focus (`:focus-visible`) rather than any focus, so a mouse-clicked button doesn't keep its tooltip either.
- Toasts no longer cover the owl buddy; with the owl on, the toast starts to its right.
- Clicking anywhere on a List view row opens the card's details again. The title stays a keyboard-reachable button.
- On desktop, the board fills the window under the header and scrolls inside itself, so its horizontal scrollbar sits at the bottom of the window instead of under the tallest column. List, Calendar and mobile keep normal page scrolling.
- The card click area is now a real button, so it no longer needs a plain element with a click handler. Clicking the card body still opens details, and keyboard users still use the type badge.
- Column titles follow changes made elsewhere without an extra effect render (React Doctor).

### Tests

- Added `layout` tokens in `src/theme/classNames.ts`, and an e2e spec (`layout.spec.ts`) that checks the edges in every view.

- Added an e2e test that clears the board, undoes from the toast and checks that a new card doesn't reuse a restored card's number.
- E2E specs open Analytics and Archive through the More menu, and visual baselines are refreshed for the Phase 2 header, List view, Settings and welcome changes.
- Export/import e2e tests write their fixture files into each test's own output directory, so parallel browser projects no longer delete each other's files.
- Added an e2e test that moves between Settings and the toast with Tab and Shift+Tab and presses Enter on Undo, plus focus-trap unit tests for a toast that precedes the dialog in the DOM and for stacked dialogs.
- Added `Popover` unit tests (portal, outside press, Escape inside a modal, focus return, viewport clamping, listener cleanup), More menu tests for reopening, a shrinking archive, Tab and toggling, and a keyboard e2e for opening Analytics from the More menu.
- Added List view tests for numeric # sorting, moving the sort between headers and the mobile Sort select; importer tests for v11 files with the "none" or "custom" preset and no usable types; and tests for the platform shortcut label and the search placeholder.
- Added e2e tests for tooltips on modal open, mouse and keyboard focus (`tooltips.spec.ts`), the toast beside the owl, clicking a List view row, and the board keeping its scrollbar at the window bottom (`board-layout.spec.ts`).
- Added AddColumn unit tests and a 1280px fit check in `columns.spec.ts`.
- Card-order and copy-paste tests now count cards by their editors and check the bottom placement; `setup.ts` stubs jsdom's `scrollIntoView`.
- Added `ActionMenu` unit tests (open, arrow keys, Escape, Tab, selection) and e2e helpers `openCardMenu` and `openColumnMenu`. New e2e checks: the menu trigger is 44px on a phone, Rename focuses the title, and the column grip shows its tooltip.
- Card click tests cover the body, checklist bar and title, a drag that ends over a card, the badge by mouse and keyboard, and mobile opening once.
- Updated view, palette and empty-state tests for the new behaviour, including Go to board switching back to the board.
- Mobile search unit tests (reveal and focus, Cancel clears and returns focus, menu no longer holds search) and a phone-size e2e case.
- Regenerated the board view visual baselines for the restructured layout (Chromium). The other snapshots are unchanged.

### Changed

- Updated dependencies to the latest semver-compatible versions (Vite 8.4, ESLint 10.17, Playwright 1.66, Vitest 5.1.2, jsdom 31.3, and others); `npm audit` now reports 0 vulnerabilities.
- Added a UI/UX design review (`docs/ui-ux-design-review.md`) that consolidates three review passes into an overall assessment, scorecard and phased roadmap, with supporting screenshots in `docs/ui-ux-review-screenshots/`.
- Added agent-ready implementation plans for the four UI/UX phases (`docs/ui-ux-phase-1-trust-fixes.md` through `docs/ui-ux-phase-4-polish.md`) and a shared `docs/ui-ux-implementation-guide.md` with conventions and the decision record; linked them from the design review.
- Added Task 2.7 to the Phase 2 plan (`docs/ui-ux-phase-2-subtract.md`): let keyboard users reach a toast's Undo and Dismiss while a modal's focus trap is active, a limitation found while reviewing the Phase 1 undo toasts.
- Settings now opens with Appearance expanded, shows three theme tiles plus a "More themes (N)" reveal instead of the full grid, and tooltips the density buttons. Data actions are grouped under a "Danger zone" heading with compact buttons.
- New boards and new installs start with no card types (the "None" preset); the starter cards render as #1–#4 with no type prefix. Existing users keep their stored preset, and importing older files still resolves to the "None" preset with no types.
- The welcome modal now shows three quick tips instead of two essay paragraphs, with a desktop-only ⌘K tip and a "Get started" button.
- Toast Undo/Dismiss are now reachable by keyboard while a modal is open: the focus trap includes the toast's focusable elements and returns focus to the previously focused element when the toast closes.
- The host clipboard paste test now waits for the context menu to close instead of asserting immediately, removing a timing flake in CI.
- Simplified Phase 2 code: the density buttons and List view headers render from option arrays, the always-true `showDragHandle` prop is gone from `CardControls`, `CardTypeSection` uses `NO_TYPES_PRESET_ID` and the shared `SelectChevron`, and a dead preset lookup is gone from the importer. The List view's due-date header now reads "Due date" (sentence case).
- The ⌘K / Ctrl+K label comes from one `commandPaletteShortcut()` helper, so the search placeholder and the welcome tip both show only the current platform's shortcut ("⌘K" on Apple devices, "Ctrl+K" elsewhere).
- The theme grid no longer asserts that the active theme exists (`!`); an unknown theme id just shows the first three tiles.

## [1.53.8] - 2026-11-14

### Changed

- Expanded the roadmap's WIP limit entry into a concrete spec: per-column optional numeric limit configurable in the column header or settings, with a visual warning when a column's card count exceeds it.
- Updated dependencies to latest semver-compatible versions (React 19.3, Vite 8.3, Tailwind 4.3.5, ESLint 10.15, Playwright 1.65, Vitest 4.1.12, Prettier 3.10, and others); bumped the CI Playwright container to `v1.65.1-noble` to match, and reformatted files for Prettier 3.10's union-type layout.
- Upgraded `react-doctor` from 0.4 to 0.9, clearing the high-severity `effect`/`toml` audit advisories; synced the `tailwindcss` range floor to 4.3.5.
- Upgraded `marked` from 17 to 18 (trims trailing blank lines from block tokens); adds ~2.6 kB gzipped to the bundle.
- Upgraded `knip` from 5 to 6 and removed the now-redundant `open` entry from `ignoreBinaries`.
- Upgraded `@testing-library/jest-dom` from 6 to 7.
- Upgraded `vitest` and `@vitest/coverage-v8` from 4 to 5 and `jsdom` from 26 to 31; no test changes required and coverage is unchanged.

## [1.53.7] - 2026-09-05

### Fixed

- Appearance and card density divider lines in Settings now span the full height of their button row instead of stopping short, by having them `self-stretch` rather than use a fixed height.

### Changed

- Ran `npm audit fix` to pick up patched transitive dependencies.

## [1.53.6] - 2026-07-02

### Fixed

- Re-enabled `HostClipboardBridge` (issue #20, second attempt) with two safety changes over the rolled-back v1.53.4 approach. Clipboard traffic is now host-mediated: copy/cut/paste post `host:clipboard:write` / `host:clipboard:read` messages to the extension, which serves them with `vscode.env.clipboard` — `navigator.clipboard` is blocked in the nested cross-origin iframe even with `allow` permission delegation, which is why v1.53.4 failed. And the bridge only activates when `host:init` advertises `capabilities: { clipboard: true }`, so against older extension versions (which can't serve the clipboard messages) it stays completely inert — deploying the web app can no longer break paste for not-yet-updated extensions. Requires extension ≥ v1.4.0 for working clipboard; either side can ship first without regressions.

### Tests

- Host-clipboard tests: capability capture from `host:init`, `readClipboardViaHost` request/response matching and timeout, bridge inertness without the capability, activation when the capability arrives, and host-mediated copy/cut/paste against a fake extension host.

## [1.53.4] - 2026-06-28

### Fixed

- Copy/cut/paste and right-click now work in card title and description fields when the board runs inside the VS Code extension (issue #20). VS Code drops the native clipboard shortcuts and context menu for content in a nested cross-origin iframe (microsoft/vscode#129178, #180234), so a host-mode-only bridge (`HostClipboardBridge`) intercepts Cmd/Ctrl+C/X/V/A and right-click on text fields and drives the async Clipboard API directly. The standalone web app installs no listeners and is unaffected. Requires the companion extension change that delegates `clipboard-read; clipboard-write` to the iframe.

### Tests

- Added unit tests for the clipboard field helpers (`clipboardFallback`) and the host-mode clipboard bridge (keyboard shortcuts, context menu paste, disabled states, Escape-to-close, and no-op outside host mode).

## [1.53.3] - 2026-06-26

### Performance

- Adding (or otherwise mutating) a card no longer re-renders every other card on the board. `SortableCardItem` is now memoized, and `CardList`/`Column` pass stable callback references instead of fresh closures on each render, so untouched cards and their subtrees (controls, badges, tooltips) skip re-rendering. Profiling showed a single card add previously re-rendering all existing cards (59 cards → 800+ fibers per commit); the work is now scoped to the changed card and its column.

### Tests

- Added render-isolation regression tests asserting that adding a card does not re-render existing `SortableCardItem`s (`SortableCardItem.memo`, `CardList.rerender`, `Column.rerender`), using a `useSortable` call-count probe.

## [1.53.2] - 2026-06-25

### Changed

- Switched the Vite React plugin from `@vitejs/plugin-react-swc` to `@vitejs/plugin-react`. Under Vite 8 / Rolldown the standard plugin transforms via the built-in Oxc pass (no separate SWC binary), which resolves the dev-server `[vite:react-swc]` performance warning and drops 4 transitive packages from the dependency tree.

## [1.53.1] - 2026-06-22

### Fixed

- When the VS Code extension sends `host:init` with `isFirstRun: true` (i.e., the user just upgraded from v1.2.x to v1.3.0), the web app now reads any existing board data from IndexedDB and posts it back to the extension to persist in VS Code `globalState`. This prevents data loss that occurred because v1.3.0 switched storage from IndexedDB (web app) to `globalState` (extension host) without migrating existing data.

### Tests

- E2E fixtures gain a declarative `seed` option so specs can load board and config state (theme, view mode, card numbering, card types, keyboard shortcuts, etc.) via `test.use({ seed: { ... } })` instead of hand-rolled `addInitScript` boilerplate. The CI base-path and welcome-modal dismissal are centralized in the fixture, with `applySeed`/`gotoApp` helpers for specs needing manual navigation control. Migrated the 7 specs that previously opted out of the shared fixture (badge-heat, calendar, card-type-filter, command-palette, list-view, visual-regression, welcome). Storage encoding is derived from the app's `STORAGE_KEYS`, keeping the seeder in sync with the localStorage→IndexedDB migration.

### Changed

- E2E CI now runs as a sharded matrix (3 browsers × 3 shards = 9 parallel jobs) inside the official Playwright container instead of a single serial job that installed all browsers on each run. Shards emit blob reports that a follow-up job merges into a single HTML report. Playwright config gains `fullyParallel: true` and pins CI `workers` to 2; CI retries reduced from 2 to 1. Job timeout lowered from 60 to 20 minutes.

## [1.53.0] - 2026-06-21

### Features

- Add "Hold to drag (hide handles)" setting in Preferences: when enabled, grip buttons are hidden and dragging cards/columns is activated by pressing and holding (200ms delay) instead. Mouse sensor uses a delay-based activation constraint to match the existing touch behavior. Default is off, preserving the current experience for existing users.

### Fixed

- Column card count badge now correctly animates to the right position when drag handles are hidden — it previously reserved space for the grip button even when it wasn't shown.

## [1.52.1] - 2026-06-18

### Fixed

- Card detail modal title field now auto-grows to fit its content (via `field-sizing: content`) instead of clipping long titles to a fixed row count, mirroring the dynamic card density behavior on the board. The density row count is retained as the minimum height.

### Changed

- React Doctor now runs only on pull requests, not on every push to `main`.

## [1.52.0] - 2026-06-18

### Features

- VS Code host mode — when embedded in the Kanbeasy VS Code extension webview (`?host=vscode`), board and settings storage is backed by the extension host via `postMessage` instead of IndexedDB, and external (Copilot/MCP) board edits apply live. Standalone web behavior is unchanged.

### Security

- Host mode pins the parent (VS Code webview) origin on the first handshake message: inbound `postMessage` events from any other origin are ignored, and data-carrying outbound posts target the pinned origin instead of broadcasting with `"*"`.

### Changed

- Host mode `host:init` handshake now times out (5s) and falls back to a default board instead of hanging the app on load if the extension host never replies.
- External (host-pushed) board changes now reset the undo/redo history, so a user can no longer undo across an MCP edit and echo a stale board back to the extension host.
- Upgrade React, React DOM, and `@types/react` to 19.2.7.
- Upgrade Vite from v7 to v8 (Rolldown bundler); bump `@vitejs/plugin-react-swc` and `@tailwindcss/vite` to latest; production build time reduced to ~159ms.
- Upgrade TypeScript from v5.9 to v6.0; bump `typescript-eslint` to v8.60 for peer-dep compatibility; remove 5 type assertions made redundant by TypeScript 6's improved inference (`BoardProvider`, `SortableCardItem`, `importBoard`).
- Upgrade tsconfig lib from `ES2022` to `ES2025`; drop redundant `DOM.Iterable` (now included in `DOM` since TypeScript 6).
- Upgrade ESLint from v9 to v10; upgrade `@eslint/js`, `eslint-plugin-react-hooks` (v5→v7), `eslint-plugin-react-refresh`, `eslint-import-resolver-typescript`, `eslint-plugin-import-x`, and `globals` (v16→v17) to latest; pin react-hooks config to `rules-of-hooks` + `exhaustive-deps` only (v7 `recommended-latest` includes React Compiler rules not applicable here).
- Upgrade `fuse.js` 7.1→7.4, `prettier` 3.8.1→3.8.3, `@playwright/test` 1.58→1.60, `marked` 17.0.4→17.0.6, `knip` 5.86→5.88.
- Add `.npmrc` with `legacy-peer-deps=true` to resolve `eslint-plugin-jsx-a11y@6.x` peer dep conflict with ESLint 10 in CI and local installs.
- Replace `findIndex` loop in `restoreCards` with an upfront `Map` index, eliminating repeated O(n) column scans.
- Add react-doctor as a dev tool with pre-commit hook, `npm run doctor` script, and GitHub Actions CI workflow for ongoing React health scanning.
- Bump `softprops/action-gh-release` from v2 to v3 in release workflow (Node 24 runtime).

### Fixed

- CommandPalette: replace effect-based state reset with inline prev-prop comparison to avoid a stale-UI flash when reopening the palette.
- ToggleSwitch: add `aria-checked` to `role="switch"` input so screen readers correctly announce toggle state.

### Tests

- Add `eslint-plugin-testing-library` to ESLint config scoped to test files; fix all 84 violations: replace `document.activeElement` with `toHaveFocus()`, replace destructured render queries with `screen`, remove redundant `cleanup()`, restructure `renderHook` out of `beforeEach`, use `within().getByRole("checkbox")` instead of `querySelector`; suppress with `eslint-disable-next-line` where direct DOM access is genuinely necessary (CSS class assertions, SVG/kbd elements, markdown HTML output).

## [1.51.0]

### Features

- Dynamic card density — new "Dynamic" option in Settings > Appearance card density selector; uses CSS `field-sizing: content` to auto-size card textareas to their content rather than a fixed row count

### Fixed

- Import board now correctly accepts `"dynamic"` as a valid card density value (was silently falling back to `"small"` before)

## [1.50.4]

### Changed

- Run `npm audit fix` to apply security patches to transitive dependencies

## [1.50.3]

### Changed

- Split `useBoardMutations` (458 lines) into four focused hooks: `useColumnMutations`, `useCardMutations`, `useCardTypeMutations`, and `useArchiveMutations`; `useBoardMutations` is now a thin combiner with an unchanged public API
- Extract `ColumnCardCountBadge`, `ColumnTitleEdit`, and `ColumnResizeHandle` subcomponents from `Column.tsx`
- Split `Board.tsx` into `DesktopBoard` and `MobileBoard` components backed by a new `useBoardScroll` hook
- Consolidate scattered magic numbers (`MAX_UNDO_HISTORY`, `SEARCH_FUZZY_THRESHOLD`, `WRITE_DEBOUNCE_MS`, `SKELETON_DELAY_MS`) into `src/constants/behavior.ts`
- Extract `useDocumentKeyDown` hook to deduplicate the shared `addEventListener`/`useEffect` pattern in `useUndoRedoKeyboard` and `useCommandPaletteShortcut`
- Add `docs/refactor-review.md` — prioritized codebase refactor review document

## [1.50.2]

### Fixed

- Update Vite to 7.3.2

## [1.50.1]

### Changed

- Bump dev dependency patch versions in lockfile (`brace-expansion`, `picomatch`, `smol-toml`, `yaml`)

## [1.50.0]

### Features

- Accent gradient background — optional radial gradient using the accent color; desktop originates from top-left corner, mobile from top-center; toggle in Settings > Appearance
- Add missing descriptions to "Column resizing", "Warn before removing columns with cards", and "Card density" settings for visual consistency

### Changed

- Bump GitHub Actions to latest major versions: `actions/checkout` v5→v6, `actions/setup-node` v5→v6, `actions/upload-artifact` v4→v7
- Remove redundant visual regression test

## [1.49.2]

### Fixed

- Prevent settings, analytics, and archive modals from stacking open simultaneously — replaced three independent `useState` booleans in `Header` with a single `activeModal` discriminated union so only one modal can be active at a time
- `resetSettings` (clear all data) now removes all settings keys from IndexedDB — previously, settings managed by `useStoredBool`/`useStoredString` were missing their `kvRemove` calls so they persisted stale values after a reset
- E2E: resolve `@typescript-eslint/consistent-type-imports` lint error in `drag-regression.spec.ts` — replace inline `import("@playwright/test").Page` with a top-level `import type { Page }`

### Changed

- Refactor: add `tc.select` composite token to `classNames.ts` and replace 4 duplicate select element class strings in `CardDetailModal` and `CardTypeSection`
- Refactor: extract `useColumnResize` hook from `Column.tsx` — moves 45 lines of resize state, mouse handlers, and cleanup effect into `src/components/board/useColumnResize.ts`; exposes `stepWidth(delta)` for keyboard accessibility
- Refactor: add `findCardWithColumn` to `dragUtils.ts` and replace identical IIFEs in `Board`, `ListView`, and `CalendarView` that each manually searched columns for a card by ID
- Refactor: centralize `@dnd-kit` attribute casting in `src/utils/dnd.ts` (`asDOMAttributes`) — removes 4 `as unknown as` casts across `CardControls`, `SortableColumnItem`, and `Column`
- Refactor: extract `SelectChevron` shared component to eliminate duplicate inline SVG+positioning in `CardDetailModal` and `CardTypeSection` (4 instances → 1 source)
- Refactor `ThemeProvider`: extract `useStoredBool` and `useStoredString` hooks (`src/theme/useStoredSetting.ts`) to eliminate 10 useState+useEffect boilerplate pairs — simple settings now declare state and persistence in a single line each

### Tests

- Unit: add `header-mobile.test.tsx` (13 tests) covering the mobile hamburger menu open/close, aria attributes, backdrop click-away, Settings/Archive/Analytics buttons, and ViewToggle mobile radiogroup
- Unit: add `SearchInput.test.tsx` (10 tests) covering the card type filter button disabled states, popover open/close, type toggle/clear, and mousedown click-away; fix seeding to use `seedKv` instead of `localStorage.setItem` so ThemeProvider reads from `kvCache`
- Unit: add `DataSection.test.tsx` (7 tests) covering `navigator.storage` estimate/persisted APIs via `Object.defineProperty` mocking, `formatBytes` KB/MB display, and import button wiring
- Unit: add `modal-exclusivity.test.tsx` (6 tests) verifying all pairwise combinations of settings/analytics/archive modals enforce mutual exclusion
- Unit: add two sensor-configuration tests to `Board.test.tsx` asserting `MouseSensor` is registered with `{ distance: 5 }` and `TouchSensor` with `{ delay: 200, tolerance: 5 }` — a unit-level regression guard so the wrong sensor can't be silently reintroduced
- E2E: add visual regression snapshots for the 6 themes missing coverage — Sage, Sky, Sand (light) and Obsidian, Ocean, Crimson (dark) — bringing all 12 themes to full screenshot parity
- E2E: add `drag-regression.spec.ts` with two tests verifying consecutive card and column drags both succeed without artificial delay — directly covers the sensor bug fixed in v1.49.1; update existing drag tests in `cards.spec.ts` and `columns.spec.ts` to remove the now-removed PointerSensor workaround (`waitForTimeout(250)`)

## [1.49.1]

### Fixed

- Drag and drop broken after first operation — replaced `PointerSensor` (with `delay: 200, tolerance: 5`) with separate `MouseSensor` (`distance: 5`) for desktop and `TouchSensor` (`delay: 200, tolerance: 5`) for mobile; mouse users now get immediate drag activation without a hold delay

## [1.49.0]

### Features

- Mobile: `ArchiveModal` renders a stacked card list on mobile instead of an HTML table — each card shows a `CardTypeBadge`, title, and archived date with a per-card checkbox; a "Select all / Deselect all" button in the action bar replaces the table-header checkbox

### Tests

- Mobile: 10 unit tests for `ArchiveModal` mobile card list covering no-table rendering, title/date display, card count, select-all button location and label toggling, indeterminate label state, individual selection, bulk-select, and restore

## [1.48.1]

### Fixed

- SEO: add meta description to `index.html` to resolve Lighthouse audit warning

### Changed

- Add `start` script (`vite preview` after build) and update `preview` script to run build then preview

## [1.48.0]

### Features

- Mobile: `CalendarView` renders a day-list on mobile instead of the 7-column grid — only days with cards in the current month are shown, sorted chronologically; today is accent-highlighted; tapping a card opens `CardDetailModal`

### Fixed

- Copying a card now preserves its due date — `dueDate` added to `CardClipboard` type and propagated through `duplicateCard`

### Tests

- Mobile: 10 unit tests for `CalendarView` mobile day list covering grid absence, day labels, today highlight, month filtering, chronological order, empty-month state, modal open on tap, and search highlighting
- Two unit tests for `duplicateCard` verifying due date is copied (with and without a date set)

## [1.47.0]

### Features

- Mobile: `ListView` renders a stacked card list on mobile instead of an HTML table — each card shows title, type (if set), column, due date (if set), and created date; tapping opens `CardDetailModal`

### Tests

- Mobile: 9 unit tests for `ListView` mobile card list covering rendering, field visibility, conditional omission of type/due date, and modal open on tap

## [1.46.1]

### Changed

- Docs: moved mobile `CardControls` action sheet item from Phase 3 to Phase 4 in responsive design plan

### Fixed

- Mobile: `AddColumn` button uses `w-full max-w-80` instead of `w-80` so it no longer overflows the viewport on small screens (≤320px)
- Mobile: modal header padding changed to `px-4 py-3` to match the navigation header; desktop keeps original `pt-4 pb-2` spacing via `sm:` overrides
- Mobile: `tc.dangerButton` gains `active:bg-red-200 dark:active:bg-red-800` press state so destructive action buttons give touch feedback
- Mobile: add `active:` press states to `tc.bgHover` (`active:bg-black/15 dark:active:bg-white/15`) so all buttons give visual feedback on touch; desktop hover behaviour unchanged

## [1.46.0]

### Features

- Mobile: tapping a card body opens the card detail modal instead of focusing an inline textarea — `SortableCardItem` renders a `<button>` on mobile in place of the `<textarea>`; desktop behavior unchanged
- Mobile: drag overlay constrained to 80% width (`w-4/5`) so the drop target remains visible behind the ghost card while dragging
- Mobile: swipe left/right on the column body navigates between columns — new `useSwipeNavigation` hook with 50px threshold and axis-dominance guard; disabled while a drag is active

### Changed

- Mobile: `+ Add Column` button in column tab bar uses `rounded-full` to match the pill-shaped tab buttons

## [1.45.1]

### Fixed

- Prevent iOS Safari from zooming on input focus — global `@media (max-width: 639px)` rule forces `font-size: 16px` on all `input`, `textarea`, and `select` elements; Safari only zooms when the computed size is below 16px

## [1.45.0]

### Features

- Mobile responsive design phases 1 & 2: `useIsMobile` hook, full-screen modal sheets (`h-dvh`), touch-friendly `PointerSensor` with delay-based drag activation, hamburger navigation overlay with frosted glass blur, mobile `ViewToggle` grid tiles, `SearchInput` full-width mode, `CommandPalette` mobile sizing, and keyboard shortcut controls hidden on touch devices
- Mobile responsive design phase 3: full-width column board layout with horizontally scrollable pill tab bar (`BoardColumnTabs`) above the board, single active column fills available width, vertical card drag-and-drop, column/card action buttons always visible on mobile, card drag handle hidden on mobile, tooltips suppressed on mobile to prevent right-edge overflow, reduced board padding (`p-4`) on mobile

### Fixed

- Hide board scroll gradients on mobile — `BoardScrollGradients` returns null when `useIsMobile` is true; desktop behaviour unchanged
- Hide column resizing and lock column order settings on mobile — both toggles in `BoardSettingsSection` are wrapped with `!isMobile`; desktop settings unchanged
- Hide compact header setting on mobile — toggle in `ThemeSection` wrapped with `!isMobile`; desktop unchanged
- Theme settings panel overflow on small screens: mode toggle (`Light/System/Dark`) now fills container width with `flex` instead of `inline-flex`, and theme swatches display in a 3-column grid (2 rows of 3) instead of a single overflowing row

### Changed

- Consolidate modal header rendering: `icon` is now optional in `ModalHeader`; `Modal` gates header on `title` alone (not `icon && title`); `ConfirmDialog` uses `Modal`'s standard header flow (gains a consistent close button, removes hand-rolled `<h2>` and hardcoded `aria-labelledby`); remove stale `"Settings"` `aria-label` fallback from `Modal`

## [1.44.0]

### Features

- Add lock column order toggle in Settings > Preferences — when enabled, column drag handles are hidden and columns cannot be reordered

## [1.43.0]

### Features

- Add 6 new themes: Sage, Sky, and Sand (light) and Obsidian, Ocean, and Crimson (dark)

### Changed

- Bump flatted from 3.3.3 to 3.4.2 to fix high severity prototype pollution and DoS vulnerabilities

## [1.42.0]

### Features

- Make keyboard shortcut hint in bottom bar clickable to open the command palette

## [1.41.0]

### Features

- Add card type filter dropdown integrated into the search bar — filter cards by type with checkbox selection, OR logic within types, AND logic with text search

### Fixed

- Scale search input right padding based on match count digit width to prevent overlap

### Changed

- Add `CLAUDE.md` that references `agents.md` as the single source of truth for AI agent instructions

## [1.40.0]

### Features

- Settings modal sections remember their open/closed state across sessions via IndexedDB

## [1.39.0]

### Features

- Expand Personal card type preset with 5 new types: Habit, Event, Reminder, Shopping, and Reading — all with unique colors from the 12-color palette

## [1.38.2]

### Fixed

- Settings modal sections now always start collapsed when opened, instead of persisting open/closed state across sessions

### Removed

- Remove `SETTINGS_SECTIONS` storage key — section collapse state is no longer persisted to IndexedDB

## [1.38.1]

### Fixed

- Fix card type presets leaking types between each other — presets are now immutable and always load their exact types fresh; selecting "Custom" starts with an empty list

### Tests

- Add e2e regression tests for preset isolation (no type leakage across presets) and custom preset clearing all types
- Replace "retains in-use types" unit test with preset isolation assertions

## [1.38.0]

### Features

- Expand Development card type preset to all 11 conventional commit types — adds build, ci, docs, perf, revert, and style alongside the existing feat, fix, refactor, chore, and test
- Expand card type color palette from 8 to 12 distinct colors (adds orange, teal, purple, lime) so every Development preset type gets a unique swatch

### Changed

- Add GitHub Actions monitoring step to release skill (poll workflow status after push, investigate failures)

## [1.37.0]

### Features

- Enrich initial board with feature-rich starter cards — new users see card types (Feature, Chore), due dates, markdown checklists, descriptions, and realistic column history out of the box

### Documentation

- Add enriched initial board item to roadmap shipped section

## [1.36.1]

### Fixed

- Eliminate redundant IndexedDB writes on page refresh that caused storage usage to grow monotonically — board state and all settings are now only written when actually changed by user action

### Documentation

- Add file and image attachments design document (`docs/file-attachments.md`)
- Add persistent storage request button to roadmap

## [1.36.0]

### Features

- Migrate persistence layer from localStorage to IndexedDB — unified async storage backend with generous quota, automatic migration of existing data, and sync in-memory cache for zero-latency reads
- Add storage usage and persistence status display in Settings > Data

### Changed

- Refactor ThemeProvider to use `kvGetBool`/`kvSetBool` for boolean settings
- Extract `applyMigrationToCache()` helper to consolidate repeated cache population logic
- Add AppLoader wrapper for async database initialization on startup
- Bump export format version to 10 (import supports all prior versions 1–10)

### Added

- `kvGetBool`/`kvSetBool` helpers in `db.ts` for boolean kv settings
- `src/utils/db.ts` — IndexedDB-backed storage module with sync cache, write coalescing, and automatic localStorage migration
- `src/components/AppLoader.tsx` — async init gate with 100ms skeleton threshold
- `fake-indexeddb` dev dependency for test environment

### Removed

- `src/utils/storage.ts` — old localStorage wrapper (replaced by `db.ts`)

### Tests

- Migrate all unit tests from localStorage to db cache helpers (`seedBoard`, `seedKv`, `kvGet`, `getBoard`)
- Add `kvGetBool`/`kvSetBool` unit tests (fallback, round-trip, string storage)
- Add IDB persistence round-trip tests (data survives cache reset + re-open)
- Add corrupt localStorage migration tests (graceful skip, partial migration)
- Add AppLoader component tests (children rendering, skeleton delay)
- Add exportBoard `readKv` coercion test for non-string values
- Update E2E tests to assert against IndexedDB instead of localStorage

## [1.35.0]

### Features

- Search now matches card descriptions in addition to titles

### Changed

- Reorder card detail modal fields: Title and Description now appear above Column, Type, and Due date
- Add tooltip to disabled view toggle buttons explaining why they are unavailable

### Tests

- Add unit test for description search matching
- Add e2e test for description search via card detail modal

### Documentation

- Add image attachments design document
- Add IndexedDB migration design document
- Add sortable table columns to roadmap

## [1.34.3]

### Changed

- Make search input and header action buttons more compact to match view toggle sizing
- Extract repeated `maxDiffPixelRatio` magic number into shared `DIFF_PIXEL_RATIO` constant in visual regression tests

## [1.34.2]

### Fixed

- Remove bullet points from checklist items in markdown preview

## [1.34.1]

### Changed

- Migrate WelcomeModal to use the shared Modal component for consistent styling

## [1.34.0]

### Features

- Add owl tip about the command palette keyboard shortcut (⌘K)

## [1.33.1]

### Changed

- Unify `UndoRedoControls` and `KeyboardShortcutHint` into a single `BottomBar` component so the shortcut hint sits flush right on views without undo/redo
- Absorb ModalHeader and content wrapper into Modal component via `icon`/`title` props, simplifying all modal consumers with consistent padding

## [1.33.0]

### Features

- Add command palette (`Cmd+K` / `Ctrl+K`) with filtered quick actions: add card, add column, switch views, open analytics/archive/settings, and focus search
- Add keyboard shortcut hint pill in bottom-right corner showing `⌘k Shortcuts`
- Add keyboard shortcuts toggle in Settings > Preferences to enable/disable shortcuts and hint (defaults to off)

### Added

- Card layout editor design document (`docs/card-layout-editor.md`)

### Tests

- Add unit tests for `useCommandPaletteShortcut` hook (5 tests: Cmd+K, Ctrl+K, works in inputs, modifier guard, unrelated keys)
- Add unit tests for `CommandPalette` component (23 tests: rendering, filtering, keyboard navigation, action execution, default card type, disabled states, view mode filtering, selection wrapping, query reset, settings via header button)
- Add unit tests for `KeyboardShortcutHint` component (2 tests: renders hint text, kbd element)
- Add regression test for keyboard shortcuts defaulting to off

## [1.32.7]

### Changed

- Rename "Ticket Types" to "Card Types" throughout the application (UI labels, code identifiers, file names, documentation)
- Bump export format to v9 with backward-compatible import for v1–v8 exports
- Add card view editor to roadmap backlog

## [1.32.6]

### Fixed

- Backfill card type label and color snapshot fields on legacy cards during migration (prevents loss of colored badges for existing users)

### Changed

- Add push step with user confirmation to `/release` skill
- Add multi-board design document (`docs/multi-board-design.md`)

## [1.32.5]

### Fixed

- Fix React duplicate key warning in card type default dropdown during type ID editing
- Tighten visual regression pixel threshold from 0.01 to 0.0005 to catch single-character text changes
- Pin calendar view visual regression test date to June 2025 to match seeded card due dates

### Changed

- Add `e2e:visual` and `e2e:snapshot` npm scripts for running visual regression tests in isolation
- Exclude visual regression tests from deployed CI e2e runs via `--grep-invert`
- Update `/check` and `/commit` skills to run full kitchen-sink (static checks, lighthouse, e2e)
- Replace Haiku agents with `/check`, `/commit`, `/snapshot` skills

### Tests

- Add Playwright visual regression snapshot tests covering all 6 themes (Slate, Stone, Rose, Midnight, Forest, Twilight), welcome modal, card detail, settings, analytics, archive, list view, calendar view, and empty board

## [1.32.4]

### Fixed

- Fix tooltips showing on column drag preview during reorder

## [1.32.3]

### Changed

- Card card type data is now static — badge color and label are snapshot at assignment time and no longer depend on current type configuration
- CardTypeBadge renders from card snapshot data instead of looking up the live type definition
- ListView type column uses card snapshot data for label and color

### Fixed

- Fix card type ID rename firing on every keystroke instead of on blur (corrupted card data during editing)
- Fix duplicate card type IDs allowed — now reverts on blur and shows red border while duplicate
- Fix removing a card type definition permanently clearing card type assignments (now preserves card data)
- Fix card migration stripping `cardTypeLabel` and `cardTypeColor` snapshot fields from localStorage data

## [1.32.2]

### Fixed

- Fix column reorder destroying all card timestamps and column history (analytics data loss)
- Fix `removeCard` no-op detection (filter always returns new array, polluting undo history)
- Fix `renameCardType`/`clearCardType` updating all columns even when unaffected
- Fix column resize event listener leak when component unmounts during active resize
- Fix card type preset switch wiping type definitions used by existing cards

## [1.32.1]

### Fixed

- Preserve non-default theme on page reload when theme preference is set to "system"
- Disable calendar view toggle when no cards have due dates

### Tests

- Add regression test for card controls hidden during drag (tooltip flash prevention)
- Add regression test for system theme preference preserving theme choice on reload
- Add tests for calendar view disabled without due dates

## [1.32.0]

### Features

- Add due date badge to column-view cards with color-coded urgency (red for overdue, amber for due within 2 days, muted for further out)
- Add search highlighting to calendar view cards, matching board and list view behavior
- Add match count badge on calendar days with 5+ cards when search matches are present
- Sticky day header with backdrop blur on calendar day cells

### Fixed

- Hide card controls during drag to prevent tooltip flash on source card
- Inline AllProviders to resolve react-refresh lint error

### Changed

- Adjust card action buttons positioning to `top: 8px, right: 8px`
- Add `margin-top: 4px` to card textarea for improved spacing
- Place checklist progress and due date badge on the same line within cards
- Increase calendar "Today" button size for easier click target

### Tests

- Extract shared Playwright fixture (`tests-e2e/fixtures.ts`) to eliminate duplicated `beforeEach` setup across 19 e2e spec files
- Extract shared `makeE2eCard` and `seedBoard` helpers for e2e test data seeding, replacing 3 duplicate `makeCard` definitions
- Replace CSS class and style attribute assertions with `data-*` attributes in e2e search and badge-heat tests
- Replace hard-coded `page.mouse.click(5, 5)` backdrop clicks with `modal-backdrop` element clicks in analytics and card-detail e2e tests
- Replace hard-coded table cell `.nth()` indices with `data-testid` selectors in list-view e2e tests
- Replace hard-coded export version assertion with `toBeGreaterThanOrEqual(2)` in export-import e2e test
- Standardize keyboard shortcut modifier detection in card-archive e2e test
- Remove redundant `smoke.spec.ts` e2e test (covered by all other specs)
- Remove stale copy-pasted comments from cards, columns, and settings e2e specs
- Fix unnecessary `await` on Playwright locator assignments in columns e2e spec
- Add `data-testid` attributes to ListView table cells for semantic test selectors
- Replace Tailwind class assertions with `data-*` attributes in search, tooltip, and badge heat tests for resilience against styling refactors
- Extract shared `renderWithProviders` test helper to eliminate duplicated provider/context boilerplate across Column tests
- Replace SVG DOM queries in OwlBuddy tests with `data-testid` attributes on owl icon components
- Consolidate repetitive tests using `it.each` in importBoard, badgeHeat, and validation test files
- Scope AnalyticsModal metric assertions to specific MetricCard containers and tighten formatDate assertions
- Add missing test coverage for ConfirmDialog (Escape key, backdrop click) and cycleTime edge cases
- Fix trivial `typeof` assertion in isNightOwlHour test with real `vi.setSystemTime` verification

## [1.31.0]

### Features

- Add 17 feature-discovery owl tips to introduce users to calendar view, list view, compact header, checklists, analytics, archive, search, undo/redo, and export/import
- Add 14 night owl puns encouraging users to log off late at night

## [1.30.0]

### Features

- Add calendar view as third viewing mode (Board | List | Calendar) with month navigation
- Add card detail modal to calendar and list views (click card/row to open)
- Replace description column with due date column in list view
- Add scrollable day cells in calendar view with fixed-height layout
- Reduce search bar width for better header layout
- Add compact header setting to hide text labels on header buttons (Appearance > Compact header)

### Fixed

- Fix ThemeProvider to accept "calendar" as a valid persisted view mode

### Tests

- Add CalendarView unit tests (12 tests: empty state, grid rendering, navigation, year boundary wrap)
- Add CalendarView e2e tests (8 tests: grid display, card visibility, month navigation, persistence)
- Add calendar view toggle tests to ViewToggle test suite
- Add compact header unit tests (5 tests: default state, label hiding, aria labels, persistence, toggle)
- Add list view due date column tests (4 tests: header, formatted date, em dash, card detail modal)
- Add calendar view card detail modal test
- Add list view card detail modal e2e test
- Add compact header e2e test (label hiding, icon accessibility, localStorage persistence)
- Fix export version expectation in e2e tests (v7 → v8)

## [1.29.0]

### Features

- Add due date field to card data model and card detail modal with native browser date picker

### Fixed

- Improve checklist progress bar track contrast on light themes (use `bg-black/10` instead of `bg-white/40`)

### Tests

- Add migration tests for `dueDate` backfill (null when missing, preserves existing, rejects non-string)
- Add CardDetailModal tests for due date input (renders empty/populated, updates on change, clears to null)

## [1.28.0]

### Features

- Add interactive checklists in card descriptions — click checkboxes to toggle in preview mode without entering edit mode
- Add "+ Add checklist item" button below description for easy item creation without typing markdown syntax
- Inline input stays focused for rapid multi-item entry (Enter to add, Escape to dismiss)
- Add checklist progress bar on board cards and card detail modal showing checked/total with accent-colored fill

### Tests

- Add unit tests for `toggleMarkdownCheckbox` utility (8 tests: toggle on/off, mixed state, uppercase X, out-of-range, indented, alternate list markers)
- Add unit tests for `checklistStats` utility (8 tests: null for no checkboxes, count checked/unchecked, mixed, uppercase X, indented, alternate markers)
- Add unit tests for interactive checkbox rendering in `MarkdownPreview` (enabled/disabled state, click callback, index attributes)
- Add e2e tests for checklist feature (9 tests: toggle checkboxes, add items, progress bar, keyboard interactions)

## [1.27.0]

### Features

- Add styled tooltip component for icon-only buttons — themed glass-blur tooltips replace native `title` attributes across card controls, column controls, undo/redo, and modal close buttons
- Add visible text labels to undo/redo buttons for improved discoverability
- Add `disabled` prop to Tooltip component to suppress tooltips on disabled buttons
- Add `aria-label` to card density buttons for screen reader accessibility

### Fixed

- Round hover backgrounds on edge buttons in control pills to match container shape
- Fix tooltip delay applying on both show and hide — delay now only applies on hover-in for instant dismissal
- Fix modal close button pushed flush-left by tooltip wrapper breaking flex layout
- Suppress undo/redo tooltips when buttons are disabled

### Tests

- Add unit tests for Tooltip component (rendering, positioning, click passthrough, accessibility attributes)
- Add e2e tests for tooltip visibility on hover (undo/redo, card controls, column controls)

## [1.26.0]

### Features

- Add default card type setting — new cards are automatically pre-tagged with the selected type; dropdown in Card Types settings section with "None" and all configured types
- Include default card type in export/import (export format bumped to v7); v1–6 imports default to null

### Changed

- Replace inline `dark:` Tailwind patterns with centralized `tc` theme tokens (`glassSubtle`, `glassOpaque`, `placeholder`, `borderHover`, `error`, `codeBg`, `searchHighlight`) across 9 component files
- Enable type-aware ESLint rules (`recommendedTypeChecked`) to catch unsafe promises, floating promises, unnecessary type assertions, and type-unsafe patterns
- Add local Lighthouse audit (`npm run lighthouse`) and include it in `kitchen-sink` pipeline between static-checks and e2e
- Ignore `open` system binary in knip config to fix false positive unlisted binary warning

### Tests

- Add unit tests for `useBoardMutations` hook — 52 tests covering all 18 mutation functions (column CRUD, card CRUD, archive, card types, reset)
- Suppress `console.warn` stderr noise in storage utility error-path tests
- Add isolated unit tests for `CardList` (13 tests), `Column` (25 tests), and `Board` (9 tests) components
- Add e2e tests for default card type setting (6 tests across 3 browsers)

## [1.25.0]

### Features

- Auto-archive cards when deleting a column instead of permanently destroying them; cards can be restored from the archive
- Dynamic theme-based favicon that updates to match the active theme's colors

### Changed

- Disable analytics button, search input, and list view toggle when there are no cards on the board
- Disable archive button when archive is empty
- Move owl assistant and undo/redo buttons to bottom of page now that footer is removed
- Add visible text labels ("Board" / "List") to view mode toggle buttons for improved discoverability
- Switch default card density from "Comfortable" (medium) to "Compact" (small) to reduce dead space; existing users who previously set a density preference are unaffected
- Reorganize settings modal into collapsible sections (Appearance, Card Types, Preferences, Data) — all collapsed by default with persistent open/close state via localStorage
- Collapse card type editor behind "Edit types" disclosure — preset dropdown always visible, type list and add button hidden until expanded
- Add descriptive subtitle to "Owl assistant" toggle explaining what it does
- Move footer credit into settings modal next to version link; remove fixed footer to reclaim vertical space
- Move card density control from Preferences to Appearance section in settings
- Add `kitchen-sink` npm script that runs static-checks and e2e tests in one command

### Fixed

- Copy/paste card now preserves the card type

### Tests

- Fix e2e tests for collapsible settings sections (Appearance, Preferences, Data must be expanded before interacting)
- Fix e2e tests for disabled navigation controls on empty boards (analytics, search, list view)
- Add dedicated e2e test suite for disabled UI states (analytics, archive, search, list view toggle)
- Bolster unit test coverage for archive, toggle switch, settings sections, and analytics components

### Documentation

- Add UI polish roadmap items: view toggle labels, compact default density, settings modal reorganization, card type disclosure, owl assistant description, footer relocation, column delete warning revisit, dynamic favicon
- Update release process to use `kitchen-sink` script for full validation

## [1.24.1]

### Changed

- Clarify analytics disclaimer to explain which metrics include archived cards vs board-only

### Tests

- Fix analytics e2e strict mode violations from disclaimer text matching metric headings

## [1.24.0]

### Features

- Include archived cards in historical analytics (cycle time, throughput, reverse time); snapshot metrics (total cards, cards in flight) remain board-only
- Show "(archived)" indicator next to archived card titles in analytics cycle time and reverse time tables

### Fixed

- Fix archive table clipping "Archived" column when card titles are long

### Tests

- Add unit tests for `additionalCards` parameter in `cycleTime` and `boardMetrics` functions
- Add integration tests verifying archived cards appear in AnalyticsModal historical metrics
- Add `isArchived` flag tests for `getCardCycleTimes` and `getCardReverseTimes`
- Add edge case tests: empty columnHistory, all-additionalCards, duplicate IDs, boundary throughput, nonexistent column refs
- Add integration test for "(archived)" label rendering in AnalyticsModal

## [1.23.0]

### Features

- Add type column to list view table showing card type label with color
- Add card archive (soft-delete): cards go to an archive instead of being permanently deleted, with browse, restore, and permanent delete from archive modal
- Add archive button in header between Analytics and Settings
- Add "Archive card" button in card detail modal

### Changed

- Replace card "Remove" button with "Archive" button on card controls
- Bump export version to 6 to include archive data; v1–5 imports default to empty archive
- Refactor archive modal from flat list to table with checkbox selection and bulk restore/delete actions

### Tests

- Add unit tests for ListView type column
- Add e2e test suite for list view (headers, type column, descriptions, empty state)
- Add unit tests for `isArchivedCard` validation
- Add integration tests for archive/restore/permanentlyDelete/clearArchive mutations and undo/redo
- Add import/export tests for v6 archive data
- Add e2e test suite for card archive workflow (archive, restore, permanent delete, undo)

## [1.22.0]

### Features

- Add night owl mode: between 10 PM and 4 AM, the owl assistant shows sleepy eyes, "go to bed!" style tips, and a "Good night!" dismiss button

### Changed

- Add `eslint-plugin-jsx-a11y` for accessibility linting (recommended preset)
- Add `eslint-plugin-import-x` for import hygiene checks (recommended + typescript presets)
- Fix duplicate import from `utils/storage` in ThemeProvider
- Replace unassociated `<label>` with `<span>` for description heading in CardDetailModal

### Fixed

- Generate HTML report in CI so Playwright report artifact is uploaded correctly
- Fix high severity vulnerabilities in minimatch and rollup dependencies

### Tests

- Implement skipped e2e test for welcome modal "show once" behavior
- Add unit tests for `isNightOwlHour` utility and night owl mode in OwlBuddy
- Update e2e owl assistant tests to handle time-dependent dismiss button text

## [1.21.1]

### Fixed

- Clear all localStorage keys (theme, density, preferences, etc.) when resetting settings

### Changed

- Add e2e tests to quality standards checklist and release process in CLAUDE.md
- Remove design notes

## [1.21.0]

### Features

- Add card type field to cards with configurable types (e.g. `feat-42`, `fix-13`) and colored badge display
- Add card type settings with preset selector (Development, Personal) and full customization (add/remove/rename/recolor)
- Add type selector dropdown in card detail modal
- Display card type badges on board cards, list view, and card detail modal header
- Export/import preserves card type data (export format bumped to v5)
- Bulk rename and clear card type mutations participate in undo/redo
- Add auto-incrementing card numbers (`#1`, `#2`, ...) displayed on board cards, card detail modal, list view, and analytics tables
- Card numbers persist outside the undo stack to prevent number reuse on undo/redo
- Duplicated cards receive fresh numbers
- Migration assigns sequential numbers to existing cards by `createdAt` order
- Export/import preserves card numbers (export format bumped to v4)

### Changed

- Replace single "Clear board data" button with three separate actions: clear board, clear settings, and clear all
- Centralize `hasSeenWelcome` localStorage key into `STORAGE_KEYS` constant
- Add `resetSettings` to ThemeProvider for resetting all settings to defaults
- Standardize modal layout: fixed header with scrollable body and consistent `p-4` spacing across all modals
- Add `max-h-[85vh]` constraint to Modal component with flex column layout
- Replace `import React from "react"` with named type imports across icon components, tests, and CardControls
- Optimize `migrateColumnsWithNumbering` conflict-avoidance from O(n²) to O(n) using Set-based lookups
- Simplify `setNextCardNumber` in BoardProvider by removing redundant wrapper around `saveCounter`

### Tests

- Add comprehensive tests for CardTypeSection (preset selection, editing, adding, removing types, color picker)
- Add unit tests for `formatCardId`, `findCardType`, migration `cardTypeId` backfill, v5 import/export
- Add e2e tests for card numbering (ascending numbers on board, modal header, list view, localStorage persistence, duplicate fresh numbers, no number reuse after deletion)
- Fix card detail modal close button e2e tests to match `#N Card Details` header format

## [1.20.1]

### Fixed

- Column reorder now resets all card analytics data (columnHistory, createdAt, updatedAt) as the analytics modal warning promises

### Documentation

- Remove known bug from roadmap: column reorder analytics reset is now implemented

## [1.20.0]

### Features

- Add WIP badge heat indicator on middle columns — card count badge progressively shifts to accent color as card count rises (3–4: light, 5–6: medium, 7–9: strong, 10+: full)

### Changed

- Extract shared `ROWS_FOR_DENSITY` constant to `src/theme/types.ts`, replacing duplicate density-to-rows mappings in CardDetailModal and SortableCardItem
- Reorganize `src/components/` into domain-based subdirectories (`board/`, `analytics/`, `shared/`, `settings/`) with per-subdirectory `__tests__/` folders
- Extract clipboard state into ClipboardContext to eliminate prop drilling through SortableColumnItem
- Extract shared `renderApp()` test utility to `src/test/renderApp.tsx`, removing duplicated function and provider imports from 22 test files
- Extract shared `formatDate` and `formatDateTime` utilities to `src/utils/formatDate.ts`, replacing duplicate definitions in CardDetailModal and ListView
- Extract `DescriptionField` component from CardDetailModal, encapsulating ~100 lines of description editing state, refs, effects, and callbacks
- Extract `MetricsTable` component from AnalyticsModal, replacing two structurally identical table blocks (~120 duplicate lines)
- Decompose `SettingsModal` into `ThemeSection`, `BoardSettingsSection`, and `DataSection` sub-components, reducing it from 333 to ~40 lines

### Tests

- Add unit tests for ClipboardProvider (useClipboard hook, copyCard, pasteCard, multiple pastes)
- Add e2e tests for copy/paste cards (hover controls, same-column paste, cross-column paste, multiple pastes, button text change)
- Add unit tests for `formatDate` and `formatDateTime` utilities
- Add unit tests for `getBadgeHeat` utility (all branches: null returns, accent percentages, bold threshold)
- Add integration tests for badge heat rendering in Column component (background-color, font-bold)
- Add e2e tests for badge heat indicator (first/last column no heat, middle column heat at 3+, bold at 10+)

## [1.19.0]

### Features

- Copy and paste cards — copy a card via card controls, then paste into any column as a duplicate with fresh ID and timestamps

### Changed

- Stretch column header input to full width with action buttons and badge overlaid using frosted glass background
- Unify column action buttons and card count badge styling to match card controls (frosted glass with backdrop blur)

## [1.18.0]

### Features

- Auto-select new card title text on add for quick editing — clicking "Add card" now focuses the textarea with the default title selected so you can immediately type to replace it

## [1.17.1]

### Fixed

- Fix e2e test hangs: attach anchor element to DOM before triggering download in `exportBoard` to ensure download event fires reliably in headless browsers
- Fix owl assistant e2e tests: replace overly broad `page.locator("p").first()` with `data-testid="owl-tip"` to avoid matching unrelated page elements
- Fix owl assistant toggle click intercepted by decorative overlay span in e2e tests
- Fix stale version assertion in export e2e test (v2 → v3)
- Fix e2e tests badge in README pointing to wrong workflow file

### Changed

- Replace `react-markdown` + `remark-gfm` (96 transitive deps) with `marked` (0 transitive deps) for smaller bundle size
- Add dependency evaluation guidelines to CLAUDE.md (bundle size, maintenance, transitive deps)
- Split post-deploy e2e workflow into install and run jobs with Playwright browser caching
- Bump `actions/checkout` and `actions/setup-node` to v5 in CI workflows

## [1.17.0]

### Features

- Add markdown rendering for card descriptions with click-to-edit UX
- Add `MarkdownPreview` component using `react-markdown` + `remark-gfm` (GFM tables, task lists, strikethrough)
- Render markdown descriptions in list view (truncated to one line)
- Show helper text in description editor indicating markdown support

### Fixed

- Fix card detail modal title textarea losing visible border due to Tailwind class conflict
- Preserve description container height across edit/preview transitions to prevent size jumps

## [1.16.1]

### Changed

- Restrict card search to titles only (exclude descriptions)

## [1.16.0]

### Features

- Add card detail modal with description field, accessible via detail button on cards
- Add `description` field to card data model with extensible `CardUpdates` partial update pattern
- Add description column to list view
- Bump export version to 3 with backward-compatible import migration for v1/v2 data
- Add column selector dropdown in card detail modal to move cards between columns
- Add `moveCard` mutation to board context for programmatic cross-column moves
- Card detail modal stays open when moving card to a different column

### Changed

- Style list view table inside a card matching column styles
- Card controls use translucent backdrop-blur background to reduce text overlap
- Replace expand icon with document icon for card detail button
- Card detail modal title rows match card density setting
- Lift card detail modal state to Board component for cross-column persistence

### Tests

- Add unit tests for `moveCard` undo/redo and same-column no-op
- Add unit tests for column selector and `onMoveCard` callback in CardDetailModal
- Add e2e tests for card detail modal (open, edit title/description, move card, close via Escape/backdrop)

## [1.15.0]

### Features

- Add read-only list view with board/list toggle in header
- Persist view mode preference in localStorage
- Include view mode in board export/import

### Tests

- Add ViewToggle unit tests and view toggle integration tests

## [1.14.0]

### Features

- Add text labels ("Analytics", "Settings") to header icon buttons for better discoverability

### Changed

- Differentiate "Add card" button with dashed border, muted text, and "+" prefix
- Hide card textarea resize handle by default, show only on hover/focus

## [1.13.1]

### Changed

- Simplify owl assistant dialog to two buttons ("One more" / "Thanks!") and add spacing between text and buttons

### Tests

- Add e2e tests for owl assistant (enable via settings, show tip, dismiss, one more)

## [1.13.0]

### Features

- Add "Owl assistant" easter egg: a floating owl buddy in the bottom-left corner that shares productivity tips and programming jokes

## [1.12.3]

### Changed

- Update kanban favicon with twilight purple theme colors

### Tests

- Add unit tests for MetricCard and AnalyticsModal components

## [1.12.2]

### Changed

- Add bottom padding to board to compensate for footer size

## [1.12.1]

### Changed

- Adjust search match count and clear button spacing for better alignment

## [1.12.0]

### Features

- Use theme accent color for focus rings, search card highlights, and drop target indicators

### Fixed

- Preserve theme choice when switching preferences within the same mode (e.g., "system" to "dark" when OS is dark)

### Changed

- Upgrade testing-library and typescript to latest patch versions
- Upgrade react and react-dom to 19.2.4
- Upgrade vitest and @vitest/coverage-v8 to v4
- Lower lighthouse performance threshold to 0.8

## [1.11.3]

### Fixed

- Fix bundle size badge showing literal `${SIZE}` due to ANSI color codes in CI build output

## [1.11.2]

### Changed

- Add Lighthouse score thresholds for accessibility (error), performance, best practices, and SEO (warn)
- Parse bundle size badge from Vite build output for accurate reporting
- Remove bundle-size PR comment workflow

## [1.11.1]

### Changed

- Add Prettier for code formatting with `format` and `format:check` scripts
- Add eslint-config-prettier to disable conflicting ESLint formatting rules
- Apply Prettier formatting to entire codebase
- Add Knip for unused code detection with `knip` script (included in static-checks)
- Remove unused exports found by Knip
- Add bundle size tracking via `preactjs/compressed-size-action` on PRs and push to main
- Add `rollup-plugin-visualizer` with `build:analyze` script for local bundle analysis
- Add shields.io bundle size badge via deployed endpoint
- Add Lighthouse CI audit workflow triggered after GitHub Pages deploy
- Add Lighthouse audit badge to README
- Extract static checks into a reusable composite GitHub Action
- Prepend `format:check` and `knip` to `static-checks` pipeline
- Harden ESLint config with eqeqeq, no-console, prefer-const, consistent-type-imports, and stricter no-unused-vars rules
- Fix all lint warnings across codebase
- Deploy to GitHub Pages only on tagged releases instead of every push to main
- Update CLAUDE.md with new scripts, architecture overview, and commit conventions
- Expand roadmap with new feature ideas and mobile/tablet usability

## [1.11.0]

### Features

- Enable undo/redo and analytics for all users (previously behind dev-only feature flag)

### Changed

- Extract reusable ToggleSwitch, ModalHeader, and MetricCard components from settings and analytics modals
- Extract useInlineEdit hook to deduplicate inline edit logic across Column and SortableCardItem
- Split BoardProvider into useBoardMutations and useCardSearch hooks for maintainability
- Add barrel exports for icons and hooks directories

### Tests

- Add unit tests for useInlineEdit hook and validation type guards
- Add e2e tests for undo/redo buttons and keyboard shortcuts
- Remove outdated feature flag mock from undo/redo integration tests

## [1.10.0]

### Features

- Add undo/redo for board actions via Cmd+Z / Cmd+Shift+Z with floating UI controls (dev-only feature flag)
- Add e2e test coverage for analytics, search, export/import, and card count badges

### Fixed

- Search match count overlapping native clear button in search input

## [1.9.2]

### Fixed

- Fix test failures from removed Close button in settings modal

## [1.9.1]

### Changed

- Remove redundant Close button from settings modal

## [1.9.0]

### Features

- Add total cards, cards in flight, throughput, and reverse time metrics to analytics modal
- Add data disclaimer note to analytics modal
- Add per-card cycle time table to analytics modal
- Add average cycle time metric to analytics modal
- Add development-only feature flag system for gating in-progress features
- Add analytics button and modal shell in header
- Add timestamps (createdAt, updatedAt) and column history tracking to cards and columns
- Bump export format to v2 with seamless v1 import migration

### Fixed

- Chrome warning about missing id attribute on search input

## [1.8.0]

### Features

- Export board data as JSON file from Settings modal for backup purposes.
- Import board data from JSON file in Settings modal to restore backups, with loading indicator and completion feedback.

### Fixed

- Card count badge sliding under column action buttons when editing column title without hovering.

## [1.7.0]

### Features

- Add card count badge to column headers that slides left on hover to clear controls.

### Fixed

- Column controls staying visible after drag-and-drop due to lingering focus.
- Column controls staying visible after adding a card due to retained button focus.
- Card count badge position when hovering a single column with no drag handle.

## [1.6.1]

### Changed

- Fix npm audit vulnerabilities in dependencies (ajv, js-yaml, lodash, playwright, tar, vite).

## [1.6.0]

### Features

- Seed initial board with example columns (To Do, In Progress, Done) for new users.
- Respect delete column warning setting — skip confirmation dialog when disabled.

## [1.5.0]

### Features

- System/auto theme preference that follows OS light/dark mode automatically.

## [1.4.0]

### Features

- Confirmation dialog when deleting a column that contains cards, preventing accidental data loss.
- Reusable `ConfirmDialog` component built on the existing `Modal`.

## [1.3.2]

### Features

- Display app version and GitHub repository link in settings modal.

## [1.3.1]

### Changed

- Improved welcome modal text with clearer explanation of kanban concepts and application usage.

## [1.3.0]

### Features

- 6 predefined color themes (3 light, 3 dark) with centralized configuration in `src/theme/themes.ts`.
- Theme picker in settings modal with light/dark segmented toggle and color swatch buttons.
- Centralized theme class tokens (`src/theme/classNames.ts`) to reduce repeated Tailwind class patterns across components.
- Accent color support via CSS custom property (`--color-accent`), used for toggle switches and focus rings.

### Changed

- ThemeProvider now dynamically applies CSS custom properties (`--color-bg`, `--color-surface`, `--color-text`, `--color-accent`) on the root element.
- Simplified Tailwind `@theme` block from 6 separate light/dark vars to 4 unified tokens.
- Migrated component classes from `bg-bg-light dark:bg-bg-dark` pattern to unified `bg-bg` pattern.
- Legacy localStorage theme values (`"light"`/`"dark"`) auto-migrate to new theme IDs.
- Footer credit updated to include Claude.
- Added conventional commits and release process to CLAUDE.md.

## [1.2.0]

### Features

- Fuzzy search for cards across all columns.

### Changed

- Search requires a minimum of 2 characters before matching.

## [1.1.1]

### Fixed

- Additional search functionality test coverage.

## [1.1.0]

### Features

- Column resizing: Users can now resize columns horizontally with a drag handle (feature-flagged).
- New setting in Settings modal to enable/disable column resizing (default: off).
- Resizing is fully accessible, persists per session, and is visually consistent with the UI.

## [1.0.1]

### Fixed

- Restore hover grab/grabbing cursor on card and column drag handles after Tailwind update.
- Fix scroll indicator gradients not appearing when content overflows horizontally after Tailwind update.

## [1.0.0]

- kanbeasy initial release version
