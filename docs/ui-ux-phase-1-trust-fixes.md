# Phase 1 — Trust Fixes

> **For coding agents:** Read [`ui-ux-implementation-guide.md`](ui-ux-implementation-guide.md) first. It has the branch, commit, test and validation rules. Steps use `- [ ]` checkboxes; tick them as you go.

**Goal:** Stop users losing work and remove behavior that is broken or misleading. No visual redesign in this phase.

**Branch:** `ui-ux/phase-1-trust-fixes`

**Why first:** Each fix is small and isolated, and these are the failures that cost users data or trust. They also add two building blocks later phases rely on: a modal that behaves correctly when stacked, and a toast with Undo.

**Review references:** [Consolidated Assessment](ui-ux-design-review.md#consolidated-assessment-three-reviews), the "Verified in the browser" table and "New findings" items 3–5.

---

## File structure

| Action | File                                                                                                                                                        | Purpose                                          |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| Modify | `src/components/shared/Modal.tsx`                                                                                                                           | Modal stack, top-only Escape, focus trap         |
| Create | `src/hooks/useFocusTrap.ts`                                                                                                                                 | Trap and restore focus                           |
| Modify | `src/hooks/index.ts`                                                                                                                                        | Export `useFocusTrap`                            |
| Modify | `src/hooks/useInlineEdit.ts`                                                                                                                                | Escape doesn't bubble                            |
| Modify | `src/components/board/DescriptionField.tsx`                                                                                                                 | Escape doesn't bubble                            |
| Modify | `src/components/settings/DataSection.tsx`                                                                                                                   | Confirm Clear actions; persistent-storage action |
| Modify | `src/components/settings/CardTypeSection.tsx`                                                                                                               | "Custom" keeps types                             |
| Modify | `src/App.tsx`, `src/components/Header.tsx`, `src/components/CommandPalette.tsx`                                                                             | Lift modal state; no DOM clicking                |
| Modify | `src/components/analytics/AnalyticsModal.tsx`, `MetricCard.tsx`, `MetricsTable.tsx`                                                                         | Copy and casing                                  |
| Create | `src/components/shared/Toast.tsx`, `src/components/shared/ToastContext.tsx`, `src/components/shared/ToastProvider.tsx`, `src/components/shared/useToast.ts` | Toast system                                     |
| Create | `src/board/useUndoToast.ts`                                                                                                                                 | Toast with a guarded Undo                        |
| Modify | `src/main.tsx`, `src/test/renderWithProviders.tsx`                                                                                                          | Mount `ToastProvider`                            |
| Modify | `src/utils/formatDate.ts`, `src/board/BoardProvider.tsx`, `src/utils/exportBoard.ts`                                                                        | Local date strings                               |

---

## Task 1.1 — Escape, stacked modals and focus trap

**Commit:** `fix(modal): keep card details open on escape and trap focus`

**Problem:** `Modal` listens for Escape on `window`. Pressing Escape in the card title or description reverts the edit _and_ closes the whole modal, because `useInlineEdit` and `DescriptionField`'s description textarea don't stop propagation. (The checklist "add item" input already calls `e.stopPropagation()`, which is why it behaves.) Escape in a `ConfirmDialog` opened from `ArchiveModal` closes **both** modals. Tab moves focus out of the modal onto `<body>`, even though the JSDoc promises a focus trap.

**Files:** `src/components/shared/Modal.tsx`, `src/hooks/useFocusTrap.ts` (new), `src/hooks/index.ts`, `src/hooks/useInlineEdit.ts`, `src/components/board/DescriptionField.tsx`

**Steps:**

- [x] In `Modal.tsx`, add a module-level stack (`const openModals: symbol[] = []`). Each open `Modal` pushes a unique token when it opens and removes it on close or unmount.
- [x] In the Escape handler: return early if `e.defaultPrevented`; return early unless this modal's token is the last element of the stack; otherwise call `onClose()`.
- [x] Create `useFocusTrap(containerRef: RefObject<HTMLElement | null>, active: boolean)`:
  - On activate, remember `document.activeElement`, then focus the first focusable descendant (`button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])`, skipping disabled and hidden elements), or the container if there are none.
  - On Tab from the last focusable element, move to the first; on Shift+Tab from the first, move to the last.
  - On deactivate, restore focus to the remembered element if it is still in the document.
- [x] Export it from `src/hooks/index.ts`. Use it in `Modal` on a ref attached to the `<dialog>`.
- [x] Don't steal focus from an element that is autofocused inside the modal. If `document.activeElement` is already inside the container after mount, leave it alone. (`CardDetailModal` focuses and selects its title; the command palette focuses its input.)
- [x] In `useInlineEdit` `onKeyDown`, add `e.preventDefault(); e.stopPropagation();` to the Escape branch.
- [x] In `DescriptionField` `handleDescriptionKeyDown`, add the same two calls to the Escape branch.
- [x] Update the `Modal` JSDoc to describe the stack and the trap accurately.

**Tests:**

- [x] Create `src/components/shared/__tests__/Modal.test.tsx`:
  - Escape calls `onClose`.
  - With two modals open, Escape closes only the top one.
  - An Escape `keydown` whose React handler called `preventDefault` doesn't close the modal.
  - Tab from the last focusable element wraps to the first; Shift+Tab wraps the other way.
  - Closing restores focus to the element that opened the modal.
- [x] `src/components/board/__tests__/CardDetailModal.test.tsx`: type in the title, press Escape → the title reverts and the modal is still rendered. Same for the description textarea.
- [x] `tests-e2e/card-detail.spec.ts`: open details, focus the title, press Escape → `card-detail-title` is still visible.
- [x] `tests-e2e/card-archive.spec.ts`: open Archive, select a card, click Delete, press Escape → the confirm dialog closes and the Archive modal stays open.

**Acceptance criteria:**

- Escape while editing a field inside any modal cancels the edit and leaves the modal open. A second Escape closes the modal.
- Escape closes only the topmost modal.
- Keyboard focus can't leave an open modal, and it returns to the trigger on close.

---

## Task 1.2 — Confirm the Clear actions

**Commit:** `fix(settings): confirm before clearing board, settings or all data`

**Problem:** `DataSection` runs `handleClearBoard`, `handleClearSettings` and `handleClearAll` immediately, with no confirmation. Meanwhile, permanently deleting archived cards does confirm.

**Files:** `src/components/settings/DataSection.tsx`

**Steps:**

- [ ] Add `const [pendingClear, setPendingClear] = useState<"board" | "settings" | "all" | null>(null)`.
- [ ] The three buttons set `pendingClear` instead of acting.
- [ ] Render one `ConfirmDialog` (`src/components/shared/ConfirmDialog.tsx`) with `open={pendingClear !== null}`, `confirmLabel="Clear"`, and copy chosen by key:

| Key        | Title             | Message                                                          |
| ---------- | ----------------- | ---------------------------------------------------------------- |
| `board`    | Clear board data? | Removes all columns and cards. You can undo this from the board. |
| `settings` | Clear settings?   | Resets appearance and preferences to their defaults.             |
| `all`      | Clear all data?   | Removes everything stored on this device. This can't be undone.  |

- [ ] On confirm, run the matching existing handler, then `setPendingClear(null)`.

**Tests:**

- [ ] `src/components/settings/__tests__/DataSection.test.tsx`: for each button, clicking it doesn't call `resetBoard`/`resetSettings`; confirming does; Cancel doesn't.
- [ ] `tests-e2e/settings.spec.ts`: Clear board → Cancel leaves the cards in place; Clear board → Clear empties the board.

**Acceptance criteria:** No Clear action runs without an explicit confirmation.

---

## Task 1.3 — Choosing "Custom" keeps the current types

**Commit:** `fix(card-types): keep existing types when switching to the custom preset`

**Problem:** `handlePresetChange` in `CardTypeSection.tsx` calls `setCardTypes([])` when `"custom"` is picked, wiping every type with no warning.

**Files:** `src/components/settings/CardTypeSection.tsx`

**Steps:**

- [ ] In `handlePresetChange`, when `presetId === "custom"`, call `setCardTypePresetId("custom")` and return **without** touching `cardTypes`.
- [ ] Open the "Edit types" disclosure automatically when switching to Custom, so the user sees what they're now editing (`setEditorOpen(true)`).

**Tests:**

- [ ] `src/components/settings/__tests__/CardTypeSection.test.tsx`: with the Development preset active, select Custom → the 11 types are still listed and the editor is open.

**Acceptance criteria:** Switching to Custom never removes types.

---

## Task 1.4 — Command palette opens modals directly

**Commit:** `fix(command-palette): open modals via state instead of clicking header buttons`

**Problem:** `CommandPalette` opens Analytics, Archive and Settings with `document.querySelector('[aria-label="Open …"]')?.click()`. When the archive is empty, the header Archive button is disabled, so "Open archive" silently does nothing. The coupling also breaks if a label changes.

**Files:** `src/App.tsx`, `src/components/Header.tsx`, `src/components/CommandPalette.tsx`

**Steps:**

- [ ] Export `type ActiveModal = "settings" | "analytics" | "archive" | null` from `Header.tsx` (or a small `src/types/ui.ts`).
- [ ] Move `const [activeModal, setActiveModal] = useState<ActiveModal>(null)` from `Header` to `App`. Pass `activeModal` and `onOpenModal`/`onCloseModal` props to `Header`. `Header` keeps rendering the three modals, driven by props.
- [ ] Pass `onOpenModal` to `CommandPalette`. Replace the three `querySelector(...).click()` branches with `onOpenModal("analytics" | "archive" | "settings")`.
- [ ] In the `actions` list, set `disabled: archive.length === 0` for `open-archive` (get `archive` from `useBoard()`), and add `archive.length` to the memo dependencies.

**Tests:**

- [ ] `src/components/__tests__/CommandPalette.test.tsx`: selecting each "Open …" action calls `onOpenModal` with the right key; "Open archive" isn't listed when the archive is empty.
- [ ] `src/__tests__/modal-exclusivity.test.tsx` still passes; update its render if the props changed.
- [ ] `tests-e2e/command-palette.spec.ts`: ⌘K → "Open settings" → the Settings modal is visible.

**Acceptance criteria:** No `querySelector(...).click()` remains in `CommandPalette.tsx`, and every listed action does something.

---

## Task 1.5 — Analytics copy and casing

**Commit:** `fix(analytics): replace misleading disclaimer and use sentence case`

**Problem:** The modal opens with a 4-line disclaimer that ends "Reordering columns resets all data", which is alarming and inaccurate. Metric labels and table headings are ALL CAPS (`uppercase tracking-wide`).

**Files:** `src/components/analytics/AnalyticsModal.tsx`, `src/components/analytics/MetricCard.tsx`, `src/components/analytics/MetricsTable.tsx`

**Steps:**

- [ ] Replace the paragraph with: "Cycle time and throughput measure cards moving from your first column to your last. Archived cards are included."
- [ ] Change the labels passed to `MetricCard` and `MetricsTable` to sentence case: "Total cards", "Cards in flight", "Avg cycle time", "Avg reverse time", "Throughput", "Card cycle times", "Card reverse times".
- [ ] Remove `uppercase tracking-wide` from the label element in `MetricCard.tsx` and the `<h3>` in `MetricsTable.tsx`.

**Tests:**

- [ ] Update the text assertions in `src/components/analytics/__tests__/AnalyticsModal.test.tsx`, `MetricCard.test.tsx` and `tests-e2e/analytics.spec.ts`.
- [ ] Add an assertion that the string "resets all data" isn't present.

**Acceptance criteria:** The disclaimer is one or two lines and accurate; no label uses CSS uppercase.

---

## Task 1.6 — Toast with Undo

**Commit:** `feat(toast): confirm archive, column removal, clear and import with an undo toast`

**Problem:** Destructive or surprising actions give no feedback. Archiving a card just makes it vanish, and the Archive button quietly enables. There is no `aria-live` region anywhere in the app. Undo exists (`useUndoableState`), but nothing offers it at the moment of loss.

**Files:** `src/components/shared/Toast.tsx`, `ToastContext.tsx`, `ToastProvider.tsx`, `useToast.ts` (all new); `src/board/useUndoToast.ts` (new); `src/main.tsx`; `src/test/renderWithProviders.tsx`; call sites listed below.

**Design:** Follow the existing context/provider/hook split used by `src/board/ClipboardContext.tsx`, `ClipboardProvider.tsx` and `useClipboard.ts`.

**Steps:**

- [ ] `useToast()` returns `{ show(options: { message: string; action?: { label: string; onClick: () => void } }): void; dismiss(): void }`.
- [ ] `ToastProvider` holds at most **one** toast. A new `show` replaces the current one. Auto-dismiss after 6000 ms; hovering or focusing the toast pauses the timer.
- [ ] `Toast` renders in a portal at the bottom-left (`fixed bottom-4 left-4 z-40`; undo/redo pills are bottom-right) inside a **persistent** container with `role="status"` and `aria-live="polite"`. The container is always mounted so screen readers announce changes. Use `tc.glassOpaque`, `tc.border` and `tc.text`. The action is a text button and there's a close "×" with `aria-label="Dismiss"`.
- [ ] `useUndoToast()` in `src/board/` combines `useToast` and `useBoard`: `showUndo(message)` shows a toast whose action calls `undo()`. **Guard:** record the `columns` and `archive` references at show time. In an effect, if either changes after the toast was shown, `dismiss()`. Undo must never revert a different action than the one announced.
  - Order matters: call `showUndo` **after** the mutation, so the captured references are the post-mutation state.
- [ ] Mount `ToastProvider` in `src/main.tsx` inside `BoardProvider`, and add it to `renderWithProviders`.
- [ ] Wire up the call sites:
  - `src/components/board/Column.tsx` `handleArchive` → "Card archived".
  - `src/components/board/Board.tsx`, `CardDetailModal` `onArchive` → "Card archived".
  - `Column.tsx` column removal (both the direct path and the `ConfirmDialog` path) → "Column removed. Its cards were archived." (or "Column removed" when it was empty).
  - `src/components/settings/DataSection.tsx` → after Clear board: "Board cleared" with Undo; after a successful import: "Board imported" (no action).

**Tests:**

- [ ] `src/components/shared/__tests__/Toast.test.tsx`: it shows a message; the action fires and dismisses; auto-dismisses after 6 s (fake timers); a new toast replaces the old one; the live region exists before any toast is shown.
- [ ] `src/board/__tests__/useUndoToast.test.tsx`: Undo restores the archived card; a second board mutation after the toast dismisses it.
- [ ] `tests-e2e/card-archive.spec.ts`: archive a card → "Card archived" is visible → click Undo → the card is back in its column.

**Acceptance criteria:** Every listed action announces itself. Undo from a toast reverts exactly the announced action, or the toast is gone.

---

## Task 1.7 — Make "Persistent storage: Not granted" actionable

**Commit:** `fix(settings): explain persistent storage and let users request it`

**Problem:** Settings → Data shows "Persistent storage: Not granted" with no explanation or action. In a local-only app this reads as "your data might be lost".

**Files:** `src/components/settings/DataSection.tsx` (`useStorageInfo` and the info panel)

**Steps:**

- [ ] Have `useStorageInfo` also return `canRequest = typeof navigator.storage?.persist === "function"` and `request()`, which calls `navigator.storage.persist()` and then re-reads `navigator.storage.persisted()`.
- [ ] When `persisted === true`, show "Storage: protected".
- [ ] When `persisted === false && canRequest`, show "Your browser may clear this data when space runs low." with a small "Keep my data" button calling `request()`. If the request is refused, show "Your browser declined. Export a backup to be safe."
- [ ] When the API is missing, hide the persistence line entirely and keep the usage line.

**Tests:**

- [ ] `DataSection.test.tsx`: mock `navigator.storage` for granted, not granted then granted on request, not granted then refused, and API missing. Check the copy and that `persist` is called.

**Acceptance criteria:** The persistence status always comes with an explanation or an action, and never shows bare jargon.

---

## Task 1.8 — Seed due dates in local time

**Commit:** `fix(board): compute starter due dates in local time`

**Problem:** `daysFromNow` in `src/board/BoardProvider.tsx` uses `toISOString().slice(0, 10)`, which is UTC. In negative-offset timezones late in the day, the starter cards' due dates land one day off from how `DueDateBadge` reads them (as local).

**Files:** `src/utils/formatDate.ts`, `src/board/BoardProvider.tsx`, `src/utils/exportBoard.ts`

**Steps:**

- [ ] Add `export function toLocalDateString(d: Date): string`, returning `YYYY-MM-DD` built from `getFullYear()`, `getMonth() + 1` and `getDate()`, zero-padded.
- [ ] Use it in `daysFromNow`.
- [ ] Replace the private `formatDate()` in `exportBoard.ts` (same logic, used for the file name) with `toLocalDateString(new Date())`.

**Tests:**

- [ ] Add cases to the existing `src/utils/__tests__/formatDate.test.ts`: `toLocalDateString(new Date(2026, 11, 19, 23, 30))` is `"2026-12-19"`, and single-digit months and days are zero-padded. Build dates from local components: fake timers don't change the timezone, and a local-time date makes the test pass in every TZ, which is exactly what the UTC bug broke. Optionally run the file once with `TZ=America/New_York npx vitest run src/utils/__tests__/formatDate.test.ts` to confirm.
- [ ] `src/__tests__/export-board.test.tsx` still passes (the file name format is unchanged).

**Acceptance criteria:** No `toISOString().slice(0, 10)` remains for user-facing dates in `src/`.

---

## Phase completion

- [ ] All eight tasks are ticked.
- [ ] `npm run static-checks` and `npm run e2e` pass.
- [ ] Checked by eye at 1280×800 and 390×844: Escape behavior, a toast after archive, the Clear confirmation.
- [ ] PR opened from `ui-ux/phase-1-trust-fixes` listing the user-visible changes.
