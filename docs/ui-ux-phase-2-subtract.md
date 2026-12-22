# Phase 2 — Subtract

> **For coding agents:** Read [`ui-ux-implementation-guide.md`](ui-ux-implementation-guide.md) first. Phase 1 must be merged. Steps use `- [ ]` checkboxes; tick them as you go.

**Goal:** Make the app simpler by **removing** things and choosing better defaults: fewer settings, fewer header controls, no developer jargon on first run, and a List view that earns its place.

**Branch:** `ui-ux/phase-2-subtract`

**Decisions this phase implements:** D1 (improve List view), D2 (no card types by default), D3 (remove five settings), D5 (hide Archive when empty). See the guide's [decision record](ui-ux-implementation-guide.md#decision-record).

**Review references:** [Consolidated Assessment](ui-ux-design-review.md#consolidated-assessment-three-reviews), "Phase 2: Subtract"; screenshots 02, 05, 09, 10.

**Storage impact:** Task 2.1 changes the export format (**v10 → v11**). Follow "Persisted data and export versions" in the guide.

---

## File structure

| Action | File                                                                                                                                  | Purpose                                     |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| Modify | `src/theme/ThemeProvider.tsx`, `src/theme/types.ts`                                                                                   | Remove five settings                        |
| Modify | `src/constants/storage.ts`                                                                                                            | `LEGACY_SETTING_KEYS`                       |
| Modify | `src/utils/exportBoard.ts`, `src/utils/importBoard.ts`                                                                                | Export v11                                  |
| Modify | `src/components/settings/ThemeSection.tsx`, `BoardSettingsSection.tsx`, `SettingsModal.tsx`, `DataSection.tsx`, `CardTypeSection.tsx` | Settings cleanup and structure              |
| Modify | `src/components/board/SortableCardItem.tsx`, `DesktopBoard.tsx`, `SortableColumnItem.tsx`, `Column.tsx`, `Board.tsx`                  | Remove hold-to-drag and lock-order branches |
| Modify | `src/App.tsx`, `src/components/BottomBar.tsx`, `src/components/SearchInput.tsx`                                                       | ⌘K always on                                |
| Modify | `src/index.css`                                                                                                                       | Remove `body.accent-gradient`               |
| Create | `src/components/shared/Popover.tsx`                                                                                                   | Shared popover (reused in Phase 3)          |
| Create | `src/components/HeaderMenu.tsx`                                                                                                       | "⋯" menu: Analytics, Archive                |
| Modify | `src/components/Header.tsx`                                                                                                           | New header layout                           |
| Modify | `src/components/analytics/AnalyticsModal.tsx`                                                                                         | Empty state                                 |
| Modify | `src/components/ListView.tsx`                                                                                                         | Sorting, keyboard, single border            |
| Modify | `src/constants/cardTypes.ts`, `src/board/BoardProvider.tsx`, `src/components/board/CardDetailModal.tsx`                               | No types by default                         |
| Modify | `src/components/WelcomeModal.tsx`                                                                                                     | New copy                                    |
| Modify | `src/hooks/useFocusTrap.ts`, `src/components/shared/Toast.tsx`, `src/components/shared/ToastProvider.tsx`                             | Keyboard access to toasts inside modals     |
| Delete | `src/__tests__/compact-header.test.tsx`                                                                                               | Setting removed                             |

---

## Task 2.1 — Remove five settings

**Commit:** `refactor(settings): remove compact header, accent gradient, hold-to-drag, column lock and shortcuts toggles`

**Why:** These settings exist to patch other problems (a crowded header, hover-only drag handles) or are purely decorative. Five of the six Preferences toggles are off by default. Removing them shrinks Settings, `ThemeProvider` and the test surface (decision D3).

**Files:** see the file structure table; plus `tests-e2e/fixtures.ts`, `tests-e2e/settings.spec.ts`, `tests-e2e/command-palette.spec.ts`.

**Steps:**

_Theme state_

- [x]] In `src/theme/ThemeProvider.tsx`, delete the `useStoredBool` state for `compactHeader`, `accentGradientEnabled`, `holdToDragEnabled`, `columnOrderLocked` and `keyboardShortcutsEnabled`, together with their setters, their lines in `resetSettings`, the `accent-gradient` body-class effect, and their fields in the context `value` and its dependency list.
- [x]] Remove the same fields from `ThemeContextValue` in `src/theme/types.ts`.
- [x]] In `src/constants/storage.ts`, remove the five keys from `STORAGE_KEYS` and add:

  ```ts
  /** Keys for settings that no longer exist. Removed from the device on load. */
  export const LEGACY_SETTING_KEYS = [
    "kanbeasy:compactHeader",
    "kanbeasy:accentGradientEnabled",
    "kanbeasy:holdToDragEnabled",
    "kanbeasy:columnOrderLocked",
    "kanbeasy:keyboardShortcutsEnabled",
  ] as const;
  ```

- [x]] In `ThemeProvider`, add a mount effect that calls `kvRemove(key)` for each legacy key. Include it in `resetSettings` too.

_UI_

- [x]] `ThemeSection.tsx`: delete the Accent gradient and Compact header toggles.
- [x]] `BoardSettingsSection.tsx`: delete the Hold to drag, Lock column order and Keyboard shortcuts toggles. What remains: Column resizing (desktop), Warn before removing columns, Owl assistant.
- [x]] `src/index.css`: delete the `body.accent-gradient` rules (both the light and dark blocks).
- [x]] `Header.tsx` and `ViewToggle.tsx`: remove `compactHeader`. Labels always show on desktop.

_Drag behavior_

- [x]] `SortableCardItem.tsx`: remove `holdToDragEnabled` and the `rootDragProps` hold branch. The root always gets `ref={setNodeRef}`, and `CardControls` always gets `showDragHandle`.
- [x]] `DesktopBoard.tsx`: `MouseSensor` uses `{ distance: 5 }` unconditionally. Remove the `holdToDrag` prop passed to `SortableColumnItem`.
- [x]] `SortableColumnItem.tsx` and `Column.tsx`: remove the `holdToDrag`/`showDragHandle=false` paths.
- [x]] `Board.tsx` and `DesktopBoard.tsx`: remove `columnOrderLocked`. Use `canDrag = columns.length > 1` and drop the `disabled` prop.

_⌘K always on_

- [x]] `App.tsx`: remove the `keyboardShortcutsEnabled` guard in the `useCommandPaletteShortcut` callback.
- [x]] `BottomBar.tsx`: delete the `keyboard-shortcut-hint` button and the `onOpenCommandPalette` prop, and update `App.tsx` to match.
- [x]] `SearchInput.tsx`: on non-mobile, set the placeholder to `Search cards (⌘K for commands)` on Apple platforms (`/Mac|iPhone|iPad/.test(navigator.userAgent)`) and `Search cards (Ctrl+K for commands)` otherwise. Mobile: `Search cards`.

_Export / import (v11)_

- [x]] `exportBoard.ts`: add `11` to the `version` union, emit `version: 11`, and remove `compactHeader` from `settings`.
- [x]] `importBoard.ts`: accept `version === 11`; update the error text to "Only versions 1–11 are supported."; delete the v8+ `compactHeader` parsing and remove `compactHeader` from `ValidatedImport`. A v8–v10 file that contains `compactHeader` must still import successfully, with the key ignored.
- [x]] `DataSection.tsx` `handleImport`: remove `setCompactHeader(...)`. Remove `setCompactHeader` from the destructured `useTheme()`.

**Tests:**

- [x]] Delete `src/__tests__/compact-header.test.tsx`.
- [x]] Update `src/components/settings/__tests__/BoardSettingsSection.test.tsx`, `SettingsModal.test.tsx`, `src/__tests__/settings-modal.test.tsx` and `src/components/__tests__/BottomBar.test.tsx`.
- [x]] `src/__tests__/export-board.test.tsx`: the export has `version: 11` and no `compactHeader`.
- [x]] `src/__tests__/import-board.test.tsx`: a v10 file with `compactHeader: "true"` imports with `ok: true`; a v11 file imports; version 12 is rejected.
- [x]] Update `src/theme/__tests__/resetSettings.test.tsx` (the five settings are no longer reset because they no longer exist; the legacy keys are removed).
- [x]] Add a `ThemeProvider` test in `src/theme/__tests__/`: a pre-seeded `kanbeasy:holdToDragEnabled` key is removed after mount.
- [x]] `tests-e2e/fixtures.ts`: remove `keyboardShortcutsEnabled` from `SeedConfig` and `buildStorageEntries`. Update `tests-e2e/command-palette.spec.ts` (⌘K works with no seed) and `tests-e2e/settings.spec.ts` (the toggles are gone).
- [x]] `src/components/__tests__/CommandPalette.test.tsx`: the palette opens without any setting.

**Acceptance criteria:**

- Settings → Preferences shows at most three toggles; Appearance has no Accent gradient or Compact header.
- ⌘K / Ctrl+K opens the command palette for a brand-new user. There's no bottom-right "Shortcuts" pill.
- Cards and columns drag by their grip handle; with more than one column, columns can always be reordered.
- Older exports (v1–v10) still import.
- `npm run knip` reports no newly unused exports.

---

## Task 2.2 — Header "More" menu

**Commit:** `feat(header): move analytics and archive into a more menu`

**Why:** The desktop header has seven controls at equal weight. Analytics and Archive are occasional destinations. Archive is disabled on every first visit, which looks broken (decision D5).

**Files:** `src/components/shared/Popover.tsx` (new), `src/components/HeaderMenu.tsx` (new), `src/components/Header.tsx`, `src/components/SearchInput.tsx`, `src/components/analytics/AnalyticsModal.tsx`, `src/components/icons/` (reuse `MoreIcon`)

**Steps:**

- [x] Extract `Popover` from the filter popover in `SearchInput.tsx` (portal into `document.body`, fixed position under an anchor, click-outside to close):

  ```ts
  type PopoverProps = Readonly<{
    open: boolean;
    onClose: () => void;
    anchorRef: RefObject<HTMLElement | null>;
    align?: "start" | "end"; // default "end"
    children: ReactNode;
    className?: string;
    "data-testid"?: string;
  }>;
  ```

  It closes on Escape (`stopPropagation` so a surrounding modal stays open) and returns focus to the anchor on close. Recompute the position on `resize`.

- [x] Change `SearchInput`'s type filter to use `Popover`, keeping `data-testid="card-type-filter-popover"`.
- [x] Create `HeaderMenu` with a "⋯" icon button (`aria-label="More"`, `aria-haspopup="menu"`, `aria-expanded`, `Tooltip` "More") opening a `Popover` that lists:
  - **Analytics** (always shown) → `onOpenModal("analytics")`.
  - **Archive (N)** → `onOpenModal("archive")`, **rendered only when `archive.length > 0`**.

  Items are `role="menuitem"` buttons in a `role="menu"` container. Up and Down arrows move focus between them.

- [x] Desktop `Header` layout: **title · search · view toggle · (spacer) · ⋯ · Settings**. Delete the standalone Analytics and Archive buttons. Keep `aria-label="Open settings"` on Settings.
- [x] Mobile menu in `Header`: keep the Analytics, Archive and Settings tiles, but render **Archive only when it has cards** (the grid becomes `grid-cols-2` when hidden). Analytics is never disabled.
- [x] `AnalyticsModal`: when the board and archive have no cards, render an empty state instead of the metrics: "Add a few cards and move them across your columns to see metrics here."

**Tests:**

- [x] `src/components/__tests__/HeaderMenu.test.tsx`: the menu opens and closes (click, Escape, click outside); Archive is hidden when empty and shown with a count otherwise; arrow-key navigation works; focus returns to the trigger.
- [x] `src/components/__tests__/SearchInput.test.tsx`: the filter popover still works through `Popover`.
- [x] `src/components/analytics/__tests__/AnalyticsModal.test.tsx`: the empty state renders with no cards.
- [x] Update `src/__tests__/header-mobile.test.tsx`, `src/__tests__/app-shell.test.tsx`, `tests-e2e/disabled-controls.spec.ts` (no disabled Archive or Analytics in the header) and `tests-e2e/card-archive.spec.ts` (open Archive through ⋯).

**Acceptance criteria:**

- The desktop header shows exactly: title, search, view toggle, ⋯, Settings.
- No header control is ever disabled. Archive appears only when it has content.

---

## Task 2.3 — List view: sorting and keyboard access

**Commit:** `feat(list): add sortable columns and keyboard-accessible rows`

**Why:** List view can't sort, its rows only respond to the mouse (`tabIndex -1`), and its Type column repeats the ID badge, so today it mostly repeats the board (decision D1).

**Files:** `src/components/ListView.tsx`

**Steps:**

- [x] Add local state `const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" } | null>(null)`, where `SortKey = "number" | "title" | "dueDate" | "column" | "created"`. `null` means **board order** (the current order, which is the default).
- [x] Each sortable `<th>` contains a `<button>` that cycles the column through asc → desc → board order. Set `aria-sort="ascending" | "descending" | "none"` on the `<th>` and show a small ▲/▼ on the active column.
- [x] Comparators: `number` numeric; `title` with `localeCompare` (case-insensitive); `dueDate` ascending with **empty dates last** in both directions; `column` by the column's index on the board; `created` by `createdAt`.
- [x] Delete the Type column. The `#` column's `CardTypeBadge` already shows the type.
- [x] Render the title cell's content as a `<button type="button">`, styled like plain text, with a visible focus ring (`tc.focusRing`), so Tab reaches every row and Enter/Space opens it.

> Revised after review: the `<tr>` keeps an `onClick` (with `cursor-pointer`) so a mouse click anywhere on the row opens the card, as users expect. The title button has no handler of its own; its activation bubbles to the row, so the card opens once either way.

- [x] Remove the outer `rounded-lg border … bg-surface p-3` wrapper in `CardTable`, keeping the inner bordered `overflow-hidden rounded-lg` container.
- [x] Check the mobile list (`ListViewMobile` path inside `ListView.tsx`) still renders, and add a sort `<select>` above it with the same keys.

**Tests:**

- [x] `src/components/__tests__/ListView.test.tsx`: clicking a header sorts and sets `aria-sort`; a third click restores board order; empty due dates sort last both ways; Tab reaches the title buttons and Enter opens details; there's no "Type" header.
- [x] Update `ListViewDueDate.test.tsx` and `ListViewMobile.test.tsx` if they assert the Type column.
- [x] `tests-e2e/list-view.spec.ts`: sort by due date, then open a card with the keyboard.

**Acceptance criteria:** Every column except `#`'s badge is sortable, every row is keyboard-operable, and the table has a single border.

---

## Task 2.4 — Settings structure

**Commit:** `feat(settings): open appearance by default, trim theme grid, group danger actions`

**Why:** Settings opens with all four sections collapsed, shows six theme tiles at once, has icon-only density buttons, and stacks red Clear buttons at the same weight as Export.

**Files:** `src/components/settings/SettingsModal.tsx`, `ThemeSection.tsx`, `DataSection.tsx`

**Steps:**

- [x] `SettingsModal.tsx`: pass `defaultOpen` to the Appearance `SettingsSection` (the prop already exists in `SettingsSection.tsx`; a saved open/closed state still wins).
- [x] `ThemeSection.tsx`:
  - [x] Show the first **3** themes of the current mode, plus the active theme if it isn't among them.
  - [x] Below them, add a text button "More themes (N)" that reveals the rest. Keep the expanded state in component state; don't persist it.
  - [x] Wrap each of the four density buttons in `Tooltip` (`src/components/shared/Tooltip.tsx`) with its name: Compact, Comfortable, Spacious, Dynamic.
- [x] `DataSection.tsx`: order the section as storage info → Export → Import → a "Danger zone" subheading (`text-xs font-medium` + `tc.textMuted`) → the three Clear buttons, sized `py-1` and `text-xs`.

**Tests:**

- [x] `src/components/settings/__tests__/SettingsModal.test.tsx`: Appearance is expanded on first open.
- [x] Add a `ThemeSection` test: 3 tiles plus "More themes" are visible; clicking it shows all 6; an active theme beyond the first three stays visible while collapsed.
- [x] Update `tests-e2e/settings.spec.ts` selectors as needed.

**Acceptance criteria:** Opening Settings shows the theme choices immediately. Destructive actions are visually separate from Export and Import.

---

## Task 2.5 — No card types by default

**Commit:** `feat(card-types): start new boards without card types`

**Why:** The default "Development" preset greets every new user with `feat-1` and `chore-2` (decision D2).

**Files:** `src/constants/cardTypes.ts`, `src/theme/ThemeProvider.tsx`, `src/components/settings/CardTypeSection.tsx`, `src/components/board/CardDetailModal.tsx`, `src/board/BoardProvider.tsx`, `src/utils/importBoard.ts`

**Steps:**

- [x] `cardTypes.ts`: add `export const NO_TYPES_PRESET_ID = "none";` and change `DEFAULT_PRESET_ID` to `NO_TYPES_PRESET_ID`.
- [x] `ThemeProvider.tsx`:
  - [x] `getInitialCardTypePresetId` accepts `"none"` as a valid stored value.
  - [x] `getInitialCardTypes("none")` returns `[]`.
  - [x] `resetSettings` resets to `"none"` with `[]` types.
- [x] **Existing users are unaffected:** `useStoredString` persists the preset on first render, so any existing install already has `"development"` (or another value) stored. Add a test proving it.
- [x] `CardTypeSection.tsx`: add a "None" option at the top of the Preset select. When the preset is `"none"`, hide "Default type for new cards" and the "Edit types" disclosure, and show a hint: "Card types add a colored label like `bug-12`. Pick a preset to start." Picking a preset from None loads that preset's types (existing behavior).
- [x] `CardDetailModal.tsx`: don't render the Type field when `cardTypes.length === 0`.
- [x] `BoardProvider.tsx` `createInitialBoard`: seed all four starter cards with `cardTypeId: null` and no `cardTypeLabel` or `cardTypeColor`. Keep the titles, descriptions, checklists and due dates. They now display as `#1`–`#4`.
- [x] `importBoard.ts`: the pre-v5 fallback already uses `DEFAULT_PRESET_ID`. Confirm it now resolves to `"none"` with `[]` types, which is correct because those files predate types.

**Tests:**

- [x] `src/__tests__/initial-board.test.tsx`: starter cards have no type and render as `#1`…`#4`.
- [x] Add a `ThemeProvider` test in `src/theme/__tests__/`: with no stored preset → `"none"` and `[]`; with stored `"development"` → the Development types survive. Update `src/theme/__tests__/defaultCardType.test.tsx` and `resetSettings.test.tsx` for the new default.
- [x] `src/components/settings/__tests__/CardTypeSection.test.tsx`: the None option exists and hides the editor; switching to Personal loads its types.
- [x] `src/components/board/__tests__/CardDetailModal.test.tsx`: no Type field without types.
- [x] `src/__tests__/import-board.test.tsx`: a v4 file imports with preset `"none"`.
- [x] Update `tests-e2e/welcome.spec.ts`, `default-card-type.spec.ts`, `card-numbering.spec.ts` and `card-type-filter.spec.ts`. Specs that need types must seed `cardTypePreset` and `cardTypes` explicitly through `fixtures.ts`.

**Acceptance criteria:**

- A brand-new user sees `#1`–`#4` on the starter cards, with no type badges, no type filter and no Type field.
- A returning user's types are untouched.

---

## Task 2.6 — Welcome modal rewrite

**Commit:** `feat(welcome): replace kanban essay with three quick tips`

**Why:** The welcome modal is two dense paragraphs and tells the user to "add a column" while three columns already exist behind it.

**Files:** `src/components/WelcomeModal.tsx`

**Steps:**

- [x] Keep the title "Welcome to Kanbeasy" and the `BoardViewIcon`.
- [x] Body: one line, "Your board is ready with a few example cards.", followed by a list:
  - [x] "Move cards to the right as work progresses."
  - [x] "Open a card to add notes, a checklist or a due date."
  - [x] "Everything stays on this device. Back it up from Settings → Data."
  - [x] Desktop only (`!useIsMobile()`): "Press ⌘K (Ctrl+K) to see every command." Use the same platform detection as Task 2.1.
- [x] Button text: "Get started". Keep `data-testid="get-started-button"` and `data-testid="welcome-description"`.

**Tests:**

- [x] `src/components/__tests__/WelcomeModal.test.tsx`: the three tips render; the ⌘K tip is hidden on mobile; the button closes the modal and sets `HAS_SEEN_WELCOME`.
- [x] `tests-e2e/welcome.spec.ts`: update the text assertions.

**Acceptance criteria:** The modal fits in a 390×844 viewport without scrolling and never contradicts the seeded board.

---

## Task 2.7 — Reach the toast from the keyboard while a modal is open

**Commit:** `fix(a11y): let keyboard users reach toast actions while a modal is open`

**Why:** Phase 1 (PR #21) added undo toasts. Several are shown while Settings is still open ("Board cleared", "Board imported"). Since Phase 1 they render above modals (`z-[60]`), so a mouse user can click Undo. But the modal's focus trap (`src/hooks/useFocusTrap.ts`) keeps Tab inside the dialog, so a keyboard user can't reach the toast's Undo or Dismiss buttons before it auto-dismisses. The current workaround is ⌘Z/Ctrl+Z (`useUndoRedoKeyboard`), and it only works when focus isn't in a text field. That makes the toast's main action mouse-only. This fails WCAG 2.1.1 (Keyboard).

**Files:** `src/hooks/useFocusTrap.ts`, `src/components/shared/Toast.tsx`, `src/components/shared/ToastProvider.tsx`

**Steps:**

- [x] Mark the toast region as a region the focus trap allows: add `data-focus-trap-allow` to the `toast-region` element in `Toast.tsx`.
- [x] In `useFocusTrap`, build the Tab cycle from the container's focusable elements **followed by** the focusable elements inside any `[data-focus-trap-allow]` region in the document. When a toast is visible:
  - [x] Tab from the dialog's last element moves to the toast's first button (Undo).
  - [x] Tab from the toast's last button (Dismiss) wraps back to the dialog's first element.
  - [x] Shift+Tab does the reverse.
  - [x] Treat focus inside an allowed region as "inside" the trap, so the trap doesn't pull focus back.
  - [x] When no toast is visible, the cycle is unchanged.
- [x] Attach the trap's `keydown` listener to `document` (still only while active), not to the container, so Tab presses made while focus is in the toast are handled. Keep the topmost-modal rule: only the topmost trap handles Tab (reuse the modal stack in `Modal.tsx`, or keep a matching stack in the hook).
- [x] Return focus when the toast closes while focused (Undo, Dismiss or timeout). In `ToastProvider`/`Toast`, remember the element that had focus just before focus entered the toast. On dismiss, if focus is inside the toast, move it back to that element, or to the topmost dialog when that element is gone. Otherwise focus falls to `<body>` and leaves the trap.
- [x] Keep the existing pause-on-focus behavior: focusing a toast button pauses auto-dismiss (`onFocus`/`onBlur` in `Toast.tsx` already do this; confirm it still fires).
- [x] Don't move focus into the toast automatically when it appears. It's a polite status message, and stealing focus would interrupt the user. The live region already announces it.

**Tests:**

- [x] `src/hooks/__tests__/useFocusTrap.test.tsx` (or extend `src/components/shared/__tests__/Modal.test.tsx`): with a modal open and a toast shown, Tab from the last dialog element focuses the toast's Undo; Tab from Dismiss returns to the first dialog element; Shift+Tab reverses; with no toast, the cycle is unchanged.
- [x] `src/components/shared/__tests__/Toast.test.tsx`: when a focused toast is dismissed, focus returns to the element that had it before. The stacked-dialog case (only the topmost trap handles Tab while focus is in the toast) is covered in `useFocusTrap.test.tsx`.
- [x] `tests-e2e/settings.spec.ts`: "keyboard users can Tab from Settings to the toast's Undo". It clears the board from Settings, moves between the dialog and the toast with Tab and Shift+Tab, presses Enter on Undo, and asserts the columns are restored with Settings still open.

> The toast region mounts at startup, so modals portalled later sit **after** it in the DOM. The trap therefore moves focus itself on every Tab rather than relying on the browser's next-in-document order, and only the topmost trap responds. `useFocusTrap.test.tsx` covers both the DOM-order and stacked-dialog cases.

**Acceptance criteria:**

- With any modal open, a keyboard user can reach and activate the toast's Undo and Dismiss with Tab and Enter before the toast times out.
- Focus never ends up on `<body>` while a modal is open.
- Showing a toast never moves focus.

---

## Phase completion

- [x] All seven tasks are ticked.
- [x] `npm run static-checks` and `npm run e2e` pass (chromium: 134 passed; firefox/webkit skipped — browsers not installed here).
- [x] Checked by eye as a **fresh profile** (clear site data) and as a returning user (import a v10 export with Development types): first-run board, header, Settings, List view.
  - Checked in Chromium at 1280×800 and 390×844 on the merged code. Fresh board, List view (no Type column, single border, sort select on mobile), Settings (Appearance expanded, trimmed themes, Data section) and the v10 import (card shows its `feat-1` label, "Board imported" toast) all render correctly.
  - Found and not fixed: (1) on the desktop board the dashed "Add Column" tile runs off the right edge at 1280px; (2) desktop List view headers give no visual sort cue until one is active; (3) the "Board imported" toast icon overlaps the first letter of its text.
- [x] PR opened from `ui-ux/phase-2-subtract`. The description lists the removed settings and the export v11 change (#22).
