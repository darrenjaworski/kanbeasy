# Phase 3 — Restructure Layout and Interaction

> **For coding agents:** Read [`ui-ux-implementation-guide.md`](ui-ux-implementation-guide.md) first. Phases 1 and 2 must be merged; this phase reuses `Popover` (Task 2.2) and assumes the five settings from Task 2.1 are gone. Steps use `- [ ]` checkboxes; tick them as you go.

**Goal:** Give every view one shared layout grid, put actions where people can see them, and make cards and columns behave the same way on desktop and mobile.

**Branch:** `ui-ux/phase-3-restructure`

**Decisions this phase implements:** D5 (no disabled views), D6 (inline title edit kept; the rest of the card opens details; visible "⋯" menu), D8 (add card at the bottom). See the guide's [decision record](ui-ux-implementation-guide.md#decision-record).

**Review references:** [Consolidated Assessment](ui-ux-design-review.md#consolidated-assessment-three-reviews), "New findings" items 1, 2 and 11; screenshots 02, 03, 05, 06, 12, 13.

**Storage impact:** None. Card **order** changes for new cards only; stored data keeps its shape.

---

## File structure

| Action | File                                                                                                                            | Purpose                                 |
| ------ | ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| Modify | `src/theme/classNames.ts`                                                                                                       | `layout.page` token                     |
| Modify | `src/components/Header.tsx`, `src/components/board/Board.tsx`, `src/components/ListView.tsx`, `src/components/CalendarView.tsx` | One page container; mobile search       |
| Modify | `src/components/board/AddColumn.tsx`, `DesktopBoard.tsx`                                                                        | Slim "Add column" strip                 |
| Modify | `src/board/useCardMutations.ts`                                                                                                 | Append new and pasted cards             |
| Modify | `src/components/board/Column.tsx`, `CardList.tsx`                                                                               | Add-card row at the bottom; column menu |
| Create | `src/components/shared/ActionMenu.tsx`                                                                                          | Accessible menu built on `Popover`      |
| Modify | `src/components/board/CardControls.tsx`, `SortableCardItem.tsx`, `ColumnCardCountBadge.tsx`, `ColumnTitleEdit.tsx`              | Visible menus; click to open            |
| Modify | `src/components/ViewToggle.tsx`, `src/components/CommandPalette.tsx`                                                            | No disabled views                       |

---

## Task 3.1 — One page container

**Commit:** `refactor(layout): share one page container across header and views`

**Problem:** At 1280px the header content starts at x=80 (`mx-auto max-w-6xl px-4`), the board at x=24 (`p-6`, full width), the List table at x=166 (centered) and Calendar at x=24. Switching views makes the page jump.

**Files:** `src/theme/classNames.ts`, `src/components/Header.tsx`, `src/components/board/Board.tsx`, `src/components/ListView.tsx`, `src/components/CalendarView.tsx`

**Steps:**

- [x] In `classNames.ts`, export a layout token alongside `tc`:

  ```ts
  export const layout = {
    /** Horizontal page padding shared by the header and every view. Full width, no max-width. */
    page: "w-full px-4 sm:px-6",
  } as const;
  ```

- [x] `Header.tsx`: replace `mx-auto max-w-6xl px-4` on the header row with `layout.page`, keeping `py-3`.
- [x] `Board.tsx` `<main>`: replace `mx-auto ${isMobile ? "p-4" : "p-6"}` with `${layout.page} py-4 sm:py-6`.
- [x] `ListView.tsx` and `CalendarView.tsx` `<main>`: use the same classes. Remove any centering wrapper that narrows the table (`mx-auto max-w-*`).

**Tests:**

- [x] New e2e `tests-e2e/layout.spec.ts`: at 1280×800 and 1440×900, for board, list and calendar views, `header-title`'s `boundingBox().x` is within 1px of the first content element's x (`column-0` for the board, the table for the list, the calendar grid for the calendar).

**Acceptance criteria:** Header and content share one left edge in every view and at every desktop width.

---

## Task 3.2 — Slim "Add column"

**Commit:** `feat(board): replace add column box with a slim strip`

**Problem:** `AddColumn` is as wide as a column (`max-w-80`) and 112px tall. At 1280px it pushes a 3-column board past the viewport (`scrollWidth` 1328 vs `clientWidth` 1232).

**Files:** `src/components/board/AddColumn.tsx`, `src/components/board/DesktopBoard.tsx`, `src/components/board/Board.tsx`

**Steps:**

- [x] Add a `variant: "strip" | "empty"` prop to `AddColumn` (default `"strip"`).
  - `strip`: `w-40 h-10 shrink-0 self-start rounded-md border border-dashed` + `tc.border`, `tc.textFaint`, `tc.textHover`, `tc.bgHover`, `tc.focusRing`, `text-sm`, label "+ Add column". The same styling as "+ Add card".
  - `empty`: today's large box, used when the board has no columns, with copy "Add your first column".
- [x] Replace its hard-coded `border-black/15 dark:border-white/15` classes with `tc` tokens.
- [x] `DesktopBoard` uses `variant="strip"`; `Board`'s empty-board branch uses `variant="empty"`.
- [x] Keep `data-testid="add-column-button"` on both.

**Tests:**

- [x] `tests-e2e/columns.spec.ts`: at 1280×800 with the starter board, the board scroller has `scrollWidth <= clientWidth`. (Math: 3×320 + 3×16 gaps + 160 + 48 padding = 1216 ≤ 1232.)
- [x] `src/components/board/__tests__/Board.test.tsx`: an empty board renders the empty variant's copy.

**Acceptance criteria:** A three-column board fits at 1280px without horizontal scrolling.

---

## Task 3.3 — "+ Add card" at the bottom; append new cards

**Commit:** `feat(board): add and paste cards at the bottom of the column`

**Problem:** "+ Add card" sits above the cards, and `addCard` and `duplicateCard` both prepend (`[card, ...c.cards]` in `src/board/useCardMutations.ts`), which goes against how most people read a list (decision D8).

**Files:** `src/board/useCardMutations.ts`, `src/components/board/Column.tsx`, `src/components/CommandPalette.tsx`

**Steps:**

- [x] In `useCardMutations.ts`, change both `addCard` and `duplicateCard` to append: `cards: [...c.cards, card]`.
- [x] In `Column.tsx`, move the add/paste row from above `<CardList>` to below it. Change its margin from `mb-3` to `mt-3`.
- [x] Paste becomes a secondary action: a small text button "Paste" to the right of "+ Add card" (no dashed box), wrapped in `Tooltip` with content `Paste "<copied title>"` from `useClipboard().copiedCard.title`. The add button's label is always "+ Add card" (delete the `"+ New"` variant).
- [x] Autofocus still targets the new card (`setAutoFocusCardId` is unchanged). Check that the new card scrolls into view: in `SortableCardItem`'s autofocus effect, call `textareaRef.current.scrollIntoView({ block: "nearest" })` before focusing.
- [x] `CommandPalette` "Add card" adds to the **end** of the first column (this follows automatically from the mutation change; check it).

**Tests:**

- [x] `src/board/__tests__/useBoardMutations.test.ts`: `addCard` and `duplicateCard` append.
- [x] Update `src/__tests__/column-add-card.test.tsx`, `src/__tests__/copy-paste-cards.test.tsx` and `src/board/__tests__/clipboard.test.tsx` for the new positions and labels.
- [x] Update `tests-e2e/cards.spec.ts`, `copy-paste.spec.ts` and `card-numbering.spec.ts`: new cards appear last; indices in `card-N` testids shift accordingly.

**Acceptance criteria:** New and pasted cards appear at the bottom of the column, directly above the add row, focused and visible.

---

## Task 3.4 — Visible menus replace hover pills

**Commit:** `feat(board): replace hover-only card and column controls with visible menus`

**Problem:** Card controls (drag, copy, details, archive) and column controls (drag, remove) only appear on hover. On touch they're always visible but only 24×24px. The column count badge slides left on hover to make room. The card pill covers the right side of the title textarea while it's being edited (screenshot 03). The column "×" sits right next to the count and reads as "close", not "remove".

**Files:** `src/components/shared/ActionMenu.tsx` (new), `src/components/board/CardControls.tsx`, `src/components/board/SortableCardItem.tsx`, `src/components/board/Column.tsx`, `src/components/board/ColumnCardCountBadge.tsx`, `src/components/board/ColumnTitleEdit.tsx`

**Steps:**

_`ActionMenu`_

- [x] Build on `Popover` (`src/components/shared/Popover.tsx`, Task 2.2):

  ```ts
  type ActionMenuItem = Readonly<{
    label: string;
    onSelect: () => void;
    danger?: boolean;
    "data-testid"?: string;
  }>;
  type ActionMenuProps = Readonly<{
    label: string; // aria-label for the trigger, e.g. "Card actions for Plan the project"
    items: ActionMenuItem[];
    triggerClassName?: string;
    "data-testid"?: string;
  }>;
  ```

  The trigger is an icon button using `MoreIcon` with `aria-haspopup="menu"` and `aria-expanded`. The menu is `role="menu"` with `role="menuitem"` buttons. Up/Down/Home/End move focus; Enter/Space select; Escape closes and returns focus to the trigger. Selecting an item closes the menu. Danger items use `tc.error`.

- [x] The trigger's hit area is at least 44×44px on touch (`useIsMobile()`); pad the button without growing the visible icon.

_Cards_

- [x] Replace the floating pill in `CardControls.tsx` with:
  - A **drag grip** at the card's top-left, beside the type badge: `CardDragIcon`, `opacity-40` that rises to `opacity-100` on `group-hover/card` and `group-focus-within/card`. Hidden on mobile (touch drag uses the long-press sensor). Keep `data-testid="card-drag-{index}"`.
  - An **`ActionMenu`** at the card's top-right, always visible (`opacity-60`, full on hover or focus), with the items: **Open details** (`card-detail-{index}`), **Copy** (`card-copy-{index}`), **Archive** (`card-archive-{index}`, danger). Trigger testid: `card-menu-{index}`.
- [x] `SortableCardItem.tsx`: lay out the card's first row as a flex row (grip · badge · spacer · menu) **above** the textarea, so nothing overlaps the title. Delete the `absolute right-2 top-2` positioning.

_Columns_

- [x] In `Column.tsx`, replace the drag/remove pill with a header row: **grip** (when `canDrag`, `drag-column-button-{index}`) · **title** (`ColumnTitleEdit`) · **count badge** · **`ActionMenu`** (`column-menu-{index}`) with items **Rename** (focuses the title input) and **Remove column** (danger, `delete-column-button-{index}`, keeping the existing confirm-when-cards logic).
- [x] `ColumnTitleEdit.tsx`: accept a `ref` (or expose a `focus()` method through `forwardRef`/`useImperativeHandle`) so Rename can focus and select the input.
- [x] `ColumnCardCountBadge.tsx`: render inline in the header row. Delete the `absolute` positioning and every `right-*`/`group-hover:right-*` class, and drop the `isMobile`/`canDrag`/`showDragHandle` props that only existed for positioning. Keep the heat styling and `data-heat-level`.

**Tests:**

- [x] `src/components/shared/__tests__/ActionMenu.test.tsx`: opens on click; arrow-key navigation; Escape closes and returns focus; selecting calls `onSelect` and closes; `aria-expanded` toggles.
- [x] Update `src/components/board/__tests__/Column.test.tsx`, `SortableCardItem.test.tsx`, `SortableColumnItem.test.tsx`, `badgeHeatColumn.test.tsx`, `src/__tests__/column-card-count.test.tsx`, `column-delete.test.tsx`, `card-delete.test.tsx`, `cursor-on-drag-handle.test.tsx` and `copy-paste-cards.test.tsx`. Actions that used to be direct clicks now open the menu first.
- [x] Update `tests-e2e/cards.spec.ts`, `columns.spec.ts`, `card-archive.spec.ts`, `copy-paste.spec.ts`, `card-count-badges.spec.ts`, `badge-heat.spec.ts`, `drag-regression.spec.ts` and `tooltip.spec.ts`. Add a helper in `tests-e2e/fixtures.ts`: `openCardMenu(page, index)` and `openColumnMenu(page, index)`.
- [x] `tests-e2e/cards.spec.ts`: at 390×844, `card-menu-0`'s bounding box is at least 44×44.

**Acceptance criteria:**

- Every card and column action can be found without hovering.
- No control overlaps the card title. The count badge never moves.
- Touch targets are at least 44px. Column removal lives in a menu, never as a lone "×".

---

## Task 3.5 — Clicking a card opens its details

**Commit:** `feat(board): open card details by clicking the card`

**Problem:** On desktop, a card's details open only through the hover pill. On mobile, a tap anywhere opens them. Decision D6: keep fast inline title editing, and make the rest of the card open details.

**Files:** `src/components/board/SortableCardItem.tsx`, `src/components/shared/CardTypeBadge.tsx`

**Steps:**

- [x] On the card root, add an `onClick` that calls `onOpenDetail(card.id)` **unless** the event target is inside the textarea, a button, an input, a link, or the `ActionMenu` popover (check with `(e.target as HTMLElement).closest("textarea, button, input, a, [role='menu']")`).
- [x] Make sure a drag doesn't also fire a click. dnd-kit's `distance: 5` activation suppresses clicks after a drag; add a test for it.
- [x] Give `CardTypeBadge` an optional `onClick`. When it's provided, render the badge as a `<button>` with `aria-label="Open details for {title}"`. `SortableCardItem` passes `handleOpenDetail`, which gives keyboard users a direct target too.
- [x] Show `cursor-pointer` on the card's non-textarea areas.
- [x] Mobile behavior is unchanged (the whole card is already a button).

**Tests:**

- [x] `src/components/board/__tests__/SortableCardItem.test.tsx`: clicking the card's footer or padding opens details; clicking the textarea doesn't; clicking the badge button opens details; Enter on the badge opens details.
- [x] `src/__tests__/card-drag-visibility.test.tsx` or `card-drag-blur.test.tsx`: a drag doesn't open details.
- [x] `tests-e2e/card-detail.spec.ts`: click a card's checklist bar → the details modal opens.

**Acceptance criteria:** Details open by clicking anywhere on a card except the title text. Inline title editing works exactly as before.

---

## Task 3.6 — No disabled views

**Commit:** `feat(views): always allow list and calendar views with helpful empty states`

**Problem:** `ViewToggle` disables List until there are cards and Calendar until a card has a due date, and the reason is only in a hover tooltip, which touch never shows (decision D5).

**Files:** `src/components/ViewToggle.tsx`, `src/components/ListView.tsx`, `src/components/CalendarView.tsx`, `src/components/CommandPalette.tsx`

**Steps:**

- [x] Delete `getDisabledReason` and every `disabled`/`Tooltip` wrapper that depends on it in `ViewToggle.tsx` (desktop and mobile).
- [x] `ListView` empty state (already "No cards yet. Switch to the board view to add some."): add a "Go to board" button that calls `setViewMode("board")`.
- [x] `CalendarView` empty state ("No cards with due dates…"): rephrase to "No cards have due dates yet. Open a card and set a due date to see it here." and add a "Go to board" button.
- [x] `CommandPalette`: remove the `!hasCards`/`!hasDueDates` conditions from `view-list`/`view-calendar` (keep "is the current view" as the only disabled condition). `open-analytics` is no longer disabled either (Analytics has an empty state from Task 2.2).

**Tests:**

- [x] Update `src/components/__tests__/ViewToggle.test.tsx`, `src/__tests__/view-toggle-integration.test.tsx`, `CalendarView.test.tsx`, `ListView.test.tsx` and `CommandPalette.test.tsx`.
- [x] Update `tests-e2e/disabled-controls.spec.ts`: the view toggles are enabled on an empty board and show empty states. Rename the spec to `empty-states.spec.ts` if almost nothing "disabled" remains.

**Acceptance criteria:** No view toggle is ever disabled, and every empty view says what to do and offers a way back.

---

## Task 3.7 — Mobile search in the top bar

**Commit:** `feat(header): add a search button to the mobile top bar`

**Problem:** On mobile, search is inside the hamburger menu, so searching takes two taps (screenshot 12).

**Files:** `src/components/Header.tsx`, `src/components/icons/` (add `SearchIcon.tsx`, exported from `icons/index.ts`)

**Steps:**

- [x] Add `SearchIcon` (a 24×24 magnifier SVG in the same style as the existing icons).
- [x] In the mobile header row, put an icon button (`aria-label="Search cards"`, 44×44) to the left of the hamburger.
- [x] Tapping it replaces the title row's middle with a full-width `SearchInput` (autofocus) plus a "Cancel" text button that clears the query and collapses the row. While search is open, hide the title to make room.
- [x] Remove `SearchInput` from the mobile menu panel.

**Tests:**

- [x] `src/__tests__/header-mobile.test.tsx`: the search button reveals and focuses the input; Cancel clears and hides it; the menu no longer contains search.
- [x] `tests-e2e/search.spec.ts`: a mobile-viewport case using the new button.

**Acceptance criteria:** Search is one tap away on mobile.

---

## Task 3.8 — Regenerate visual baselines

**Commit:** `test: regenerate visual baselines after layout restructure`

**Steps:**

- [x] Run `npm run e2e:snapshot` (or the `/snapshot` skill) in the CI Playwright container image. _Done locally on macOS, Chromium only, because Docker isn't available here. The existing baselines are macOS files too. Regenerate them in the CI image when Docker is available._
- [x] Review every changed PNG against the intent of Tasks 3.1–3.7 before committing. A diff that isn't explained by this phase is a bug.

---

## Phase completion

- [x] All eight tasks are ticked.
- [x] `npm run static-checks` and `npm run e2e` pass (including the new `layout.spec.ts`).
- [ ] Checked by eye at 1280×800, 1440×900 and 390×844 in a light and a dark theme: aligned edges, no horizontal scroll with three columns, menus reachable by keyboard, cards open on click.
- [ ] PR opened from `ui-ux/phase-3-restructure` with before/after screenshots of the board at 1280px and mobile.
