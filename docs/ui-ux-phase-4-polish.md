# Phase 4 — Polish and Consistency

> **For coding agents:** Read [`ui-ux-implementation-guide.md`](ui-ux-implementation-guide.md) first. Phases 1–3 must be merged. Tasks in this phase are **independent of each other** unless noted, so they can be done in any order or in parallel branches off `ui-ux/phase-4-polish`. Steps use `- [ ]` checkboxes; tick them as you go.

**Goal:** Make the details consistent and accessible: one card ID format, readable colors in every theme, a clear primary action, and tidier card details, archive, calendar, search and drag feedback.

**Branch:** `ui-ux/phase-4-polish`

**Decisions this phase implements:** D4 (Compact density with a clamp cue), D7 (primary button with per-theme on-accent color). See the guide's [decision record](ui-ux-implementation-guide.md#decision-record).

**Review references:** [Consolidated Assessment](ui-ux-design-review.md#consolidated-assessment-three-reviews), "New findings" items 7–10; screenshots 04, 06, 07, 08, 11.

**Storage impact:** None.

---

## File structure

| Action | File                                                                                               | Purpose                                        |
| ------ | -------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| Modify | `src/utils/cycleTime.ts`, `src/utils/boardMetrics.ts`, `src/components/analytics/MetricsTable.tsx` | Structured card identity in metrics            |
| Modify | `src/components/archive/ArchiveTableRow.tsx`, `src/components/archive/ArchiveModal.tsx`            | ID badge, per-row restore, relative dates      |
| Create | `src/utils/readableColor.ts`                                                                       | Contrast-safe type colors                      |
| Modify | `src/components/shared/CardTypeBadge.tsx`                                                          | Use readable colors                            |
| Modify | `src/theme/themes.ts`, `src/theme/ThemeProvider.tsx`, `src/index.css`, `src/theme/classNames.ts`   | `onAccent`, `primaryButton`, `disabled` tokens |
| Modify | `src/components/board/CardDetailModal.tsx`, `src/components/board/DescriptionField.tsx`            | Detail layout                                  |
| Modify | `src/utils/formatDate.ts`                                                                          | `formatRelativeTime`                           |
| Modify | `src/components/CalendarView.tsx`                                                                  | Day pills, done state, fit to viewport         |
| Create | `src/components/board/CardSummary.tsx`                                                             | Shared static card face                        |
| Modify | `src/components/board/BoardDragOverlay.tsx`                                                        | Faithful drag preview                          |
| Modify | `src/components/SearchInput.tsx`, `src/components/BottomBar.tsx`                                   | Search layout and hints; disabled token        |
| Modify | `src/components/board/SortableCardItem.tsx`                                                        | Clamp cue                                      |
| Modify | `src/components/settings/CardTypeSection.tsx`                                                      | Shared chevron; stable keys                    |

---

## Task 4.1 — One card ID format everywhere

**Commit:** `fix(ids): show card type badges in analytics and archive tables`

**Problem:** The board, List and Calendar show `chore-4`, but Analytics tables show `#4 Set up the repo` (the string is built in `cycleTime.ts` and `boardMetrics.ts` as `` `#${card.number} ${card.title}` ``) and the desktop Archive shows `#2`.

**Files:** `src/utils/cycleTime.ts`, `src/utils/boardMetrics.ts`, `src/components/analytics/MetricsTable.tsx`, `src/components/analytics/AnalyticsModal.tsx`, `src/components/archive/ArchiveTableRow.tsx`, `src/components/archive/ArchiveModal.tsx` (`ArchiveMobileCard`)

**Steps:**

- [ ] In the row types in `cycleTime.ts` and `boardMetrics.ts`, replace the combined `cardTitle` with `number: number`, `title: string`, `cardTypeId: string | null` and `cardTypeColor?: string`.
- [ ] `MetricsTable.tsx`: the row type matches; render `<CardTypeBadge number cardTypeId cardTypeColor />` followed by the title. Truncate with CSS (`truncate`) instead of the `slice(0, 40)` + `"..."` logic. Use a stable `key` (card id) instead of the index; add `id` to the rows.
- [ ] `ArchiveTableRow.tsx` and `ArchiveMobileCard`: replace `#{card.number}` with `<CardTypeBadge />`.

**Tests:**

- [ ] Update `src/utils/__tests__/cycleTime.test.ts` and `boardMetrics.test.ts` for the new row shape.
- [ ] `src/components/analytics/__tests__/AnalyticsModal.test.tsx` and `src/components/archive/__tests__/ArchiveTableRow.test.tsx`: a typed card shows `chore-4`; an untyped card shows `#4`.

**Acceptance criteria:** A card's ID reads the same in every view, modal and table.

---

## Task 4.2 — Readable card type colors

**Commit:** `fix(a11y): ensure card type badges meet contrast in every theme`

**Problem:** Type colors are fixed hex values used directly as text color. In light themes, the green `feat` badge measures about **2.3:1** (WCAG AA needs 4.5:1).

**Files:** `src/utils/readableColor.ts` (new), `src/components/shared/CardTypeBadge.tsx`

**Steps:**

- [ ] Create `readableColor.ts` with:
  - `contrastRatio(fg: string, bg: string): number` (WCAG relative luminance, hex input).
  - `readableTypeColor(hex: string, background: string, min = 4.5): string`, which keeps the hue and saturation and steps lightness (in HSL) toward black when the background is light, or toward white when it's dark, until `contrastRatio >= min`. Return a hex string. Memoize by `(hex, background)`.
- [ ] `CardTypeBadge.tsx`: read the active theme's surface color (`useTheme()` → the current theme's `colors.surface`; add a small selector or expose `themeColors` from the context if it isn't there). Use `readableTypeColor(cardTypeColor, surface)` for the text color. Keep the translucent `${cardTypeColor}20` background tint.

**Tests:**

- [ ] `src/utils/__tests__/readableColor.test.ts`: for **every** color in `CARD_TYPE_COLORS` and every type color in `CARD_TYPE_PRESETS` (`src/constants/cardTypes.ts`) × every theme's `surface` in `src/theme/themes.ts`, `contrastRatio(readableTypeColor(c, s), s) >= 4.5`. Plus known-value tests for `contrastRatio` (black/white = 21).
- [ ] `src/components/shared/__tests__/CardTypeBadge.test.tsx`: the rendered color differs from the raw `#22c55e` in a light theme.

**Acceptance criteria:** Every type badge passes 4.5:1 against the card surface in all 12 themes.

---

## Task 4.3 — Primary button and a neutral Archive action

**Commit:** `feat(theme): add primary button with per-theme on-accent color`

**Problem:** Every button shares the same low-contrast glass style, so modals have no clear main action. Meanwhile "Archive card" in the card details uses the red `dangerButton`, even though archiving is reversible.

**Files:** `src/theme/themes.ts`, `src/theme/ThemeProvider.tsx`, `src/index.css`, `src/theme/classNames.ts`, `src/components/WelcomeModal.tsx`, `src/components/archive/ArchiveTableRow.tsx`, `src/components/ListView.tsx`, `src/components/CalendarView.tsx`, `src/components/board/CardDetailModal.tsx`

**Steps:**

- [ ] Add `readonly onAccent: string` to `ThemeColors` in `themes.ts`, and set it for all 12 themes. Start with `#ffffff` for dark accents and `#0f172a` (or the theme's `text`) for light or bright accents such as amber; let the test below decide.
- [ ] `ThemeProvider.tsx`: next to the existing `setProperty` calls, add `root.style.setProperty("--color-on-accent", theme.colors.onAccent)`.
- [ ] `src/index.css` `@theme` block: add a default `--color-on-accent: #ffffff;` next to `--color-accent`, so Tailwind v4 generates `text-on-accent`/`bg-on-accent` utilities. `ThemeProvider` overrides the value at runtime, as it already does for the other four colors.
- [ ] `classNames.ts`: add the composites
  - `primaryButton = "bg-accent text-on-accent font-medium hover:opacity-90 active:opacity-80 transition-opacity " + focusRing`
  - `quietButton = textMuted + " " + textHover + " text-sm underline-offset-2 hover:underline " + focusRing`
- [ ] Apply `tc.primaryButton` to **one** action per surface: Welcome "Get started"; the "Go to board" buttons in the List and Calendar empty states (Task 3.6); the per-row "Restore" in Archive (Task 4.5).
- [ ] `CardDetailModal.tsx`: change the Archive button from `tc.dangerButton` to `tc.quietButton` (done together with Task 4.4's footer).
- [ ] Keep `tc.dangerButton` for irreversible actions only: permanent delete in Archive, the Clear buttons, and `ConfirmDialog` confirms.

**Tests:**

- [ ] `src/theme/__tests__/themes.test.ts` (new file in the existing folder): for every theme, `contrastRatio(onAccent, accent) >= 4.5` (reuse `contrastRatio` from Task 4.2; if 4.2 isn't merged yet, do 4.2 first).
- [ ] `src/components/__tests__/WelcomeModal.test.tsx`: the button carries the `bg-accent` class.

**Acceptance criteria:** Each modal or empty state has at most one accent-filled button, it's readable in every theme, and red means irreversible.

---

## Task 4.4 — Card details layout

**Commit:** `feat(card-detail): reorganize card details around the title`

**Problem:** The modal title repeats metadata ("feat-1 Card Details"), the fields are a long single column (Title, Description, Column, Type, Due date), the checklist progress bar sits under "+ Add checklist item" instead of with the checklist, and a full-width red Archive button dominates (screenshot 04).

**Files:** `src/components/board/CardDetailModal.tsx`, `src/components/board/DescriptionField.tsx`

**Steps:**

- [ ] Modal `title`: the card ID only, via `formatCardId(card.number, card.cardTypeId, cardTypes)` from `src/utils/formatCardId.ts` (for example `feat-1` or `#1`).
- [ ] The title textarea comes first, styled as a heading (`text-lg font-semibold`, no visible border until hover or focus). Keep the `card-detail-title` testid and `useInlineEdit` behavior.
- [ ] Below the title, one compact row (`grid grid-cols-2 sm:grid-cols-3 gap-3`): **Column** select, **Due date** input, **Type** select (hidden with no types, per Task 2.5). Keep the labels (`text-xs`) and testids.
- [ ] Then **Description**. Move `ChecklistProgress` out of `CardDetailModal` and into `DescriptionField`, rendered directly **above** the preview whenever the description contains checklist items.
- [ ] Footer row: a quiet **Archive** button on the left (`tc.quietButton`, `ArchiveIcon`, `card-detail-archive`), and on the right a single line `Created {date} · Updated {date}` (`card-detail-metadata`) using `formatDate` (date only; the time goes in a `title` attribute).

**Tests:**

- [ ] Update `src/components/board/__tests__/CardDetailModal.test.tsx`: the heading shows the card ID, the field order, the progress bar inside the description area, metadata on one line.
- [ ] Update `tests-e2e/card-detail.spec.ts` and `checklist.spec.ts` selectors as needed.

**Acceptance criteria:** At 1280×800 the card details for a starter card fit without scrolling, and the title is the most prominent element.

---

## Task 4.5 — Archive usability

**Commit:** `feat(archive): restore individual cards and show relative archive dates`

**Problem:** Restoring one card means ticking its checkbox and then using the toolbar. Titles truncate ("Write document…") while the date column ("Dec 19, 2026, 10:23 PM") takes the space (screenshot 08).

**Files:** `src/components/archive/ArchiveTableRow.tsx`, `src/components/archive/ArchiveModal.tsx`, `src/utils/formatDate.ts`

**Steps:**

- [ ] Add `formatRelativeTime(ts: number, now = Date.now()): string` to `formatDate.ts` using `Intl.RelativeTimeFormat(undefined, { numeric: "auto" })`, choosing the unit by size (seconds → "just now"; minutes; hours; days; past 30 days, fall back to `formatDate(ts)`).
- [ ] `ArchiveTableRow`: the Archived cell shows `formatRelativeTime(card.archivedAt)` with `title={formatDateTime(card.archivedAt)}`. Narrow that column header in `ArchiveModal` from `w-48` to `w-28`.
- [ ] Add a per-row **Restore** button (`tc.primaryButton` if Task 4.3 is merged, otherwise `tc.button`; `text-xs px-2 py-1`; `data-testid="archive-restore-{card.id}"`) calling `restoreCards([card.id])` from `useBoard`. Disable it when `columns.length === 0`, with a `title` explaining "Add a column first". Add a narrow column for it.
- [ ] `ArchiveMobileCard`: add the same Restore button.
- [ ] Keep the checkboxes and the bulk toolbar for multi-select.

**Tests:**

- [ ] `src/utils/__tests__/formatDate.test.ts`: `formatRelativeTime` for 10 s, 5 min, 3 h, 2 days, 45 days (fixed `now`).
- [ ] `src/components/archive/__tests__/ArchiveTableRow.test.tsx` and `ArchiveModal.test.tsx`: per-row restore removes only that card from the archive.
- [ ] `tests-e2e/card-archive.spec.ts`: archive → open Archive → per-row Restore → the card is back on the board.

**Acceptance criteria:** One click restores one card, and titles aren't truncated at the modal's default width for typical lengths (under 40 characters).

---

## Task 4.6 — Calendar polish

**Commit:** `feat(calendar): compact day pills, muted done cards, fit month to viewport`

**Problem:** In day cells the monospace `feat-3` badge eats about 40% of the width and truncates titles. Done cards look like active ones. There's a double border. At 1280×800 the last week is cut off (screenshot 06).

**Files:** `src/components/CalendarView.tsx`

**Steps:**

- [ ] Day pill content: an 8px dot in `card.cardTypeColor` (omit when untyped), then the title. Remove `CardTypeBadge` from the pills and put the full ID in the button's `title`/`aria-label` (`"chore-4: Set up the repo"`).
- [ ] Cards in the **last** column (`columns[columns.length - 1]`) render with `opacity-60 line-through`.
- [ ] Remove the outer `rounded-lg border … bg-surface p-3` wrapper so the grid has a single border.
- [ ] Size rows to fit: make the grid's height `calc(100dvh - <header height> - <page padding> - <month nav height>)` with `grid-template-rows: auto repeat(<weeks>, minmax(0, 1fr))`, and let each cell's card list scroll internally (`overflow-y-auto`) when it overflows. Keep a sensible minimum (`min-h-20`) so small viewports scroll the page instead of squashing cells.

**Tests:**

- [ ] Update `src/components/__tests__/CalendarView.test.tsx` and `CalendarViewMobile.test.tsx`: there's no badge in pills, the dot is present for typed cards, last-column cards carry `line-through`.
- [ ] `tests-e2e/calendar.spec.ts`: at 1280×800, the last week row's bottom edge is within the viewport.

**Acceptance criteria:** The whole month is visible at 1280×800, titles get most of the pill width, and finished work is visually distinct.

---

## Task 4.7 — Faithful drag overlay

**Commit:** `feat(board): show the full card face while dragging`

**Problem:** `BoardDragOverlay` renders only the title, so the type badge, checklist bar and due date vanish mid-drag and reappear on drop.

**Files:** `src/components/board/CardSummary.tsx` (new), `src/components/board/BoardDragOverlay.tsx`

**Steps:**

- [ ] Create a presentational `CardSummary({ card }: { card: Card })` that renders the static card face: `CardTypeBadge`, the title (`whitespace-pre-wrap`, `line-clamp-3`), then the row with `ChecklistProgress` and `DueDateBadge`, with the same spacing as `SortableCardItem`.
- [ ] `BoardDragOverlay`: render `CardSummary` inside the existing overlay container. Keep the width behavior (`w-4/5` on mobile) and match the source card's width on desktop (use `w-80`, or the column width when resizing is enabled).

**Tests:**

- [ ] `src/components/board/__tests__/CardSummary.test.tsx`: it renders the badge, title, progress and due date when present.
- [ ] Update `src/__tests__/card-drag-visibility.test.tsx` if it asserts the overlay's contents.

**Acceptance criteria:** A dragged card looks the same as the card at rest.

---

## Task 4.8 — Search polish and one disabled style

**Commit:** `fix(search): stable match count layout, escape closes filter, short-query hint`

**Problem:** `SearchInput` positions the match count absolutely and pads the input with a ladder of hard-coded classes (`pr-18`/`pr-22`/`pr-23`/`pr-25`). One-character queries silently do nothing (`useCardSearch` requires 2). Disabled opacity varies between 30% and 40%.

**Files:** `src/components/SearchInput.tsx`, `src/theme/classNames.ts`, `src/components/BottomBar.tsx`, plus any component using `disabled:opacity-*`

**Steps:**

- [ ] Restructure `SearchInput` as a flex container that looks like the input (border, glass, focus ring via `focus-within:`): a borderless `<input className="flex-1 min-w-0 …">`, then the match count (`shrink-0 text-xs`), then the filter button. Delete `getMatchCountPadding`.
- [ ] When `searchQuery.trim().length === 1`, show "Type 2+ characters" in the match-count slot (`tc.textFaint`).
- [ ] Confirm Escape closes the filter popover (it's inherited from `Popover` since Task 2.2; add the test if it's missing). Escape in the input clears a non-empty query.
- [ ] Add `disabled = "disabled:opacity-40 disabled:pointer-events-none"` to `tc` and replace every `disabled:opacity-30`/`disabled:opacity-40` + `disabled:pointer-events-none` pair across `src/components` with `tc.disabled` (`grep -rn "disabled:opacity" src/components`).

**Tests:**

- [ ] `src/components/__tests__/SearchInput.test.tsx`: the hint shows for one character; the count shows for matches; Escape clears the query; Escape closes the filter popover.
- [ ] `tests-e2e/search.spec.ts`: a query with 120+ matches (seeded) doesn't overlap the input text. Assert that the count's bounding box doesn't intersect the input's text area.

**Acceptance criteria:** The match count never overlaps typed text, short queries explain themselves, and every disabled control uses the same treatment.

---

## Task 4.9 — Show when a card title is clipped

**Commit:** `feat(board): indicate clipped card titles in compact density`

**Problem:** In Compact density (the default, `ROWS_FOR_DENSITY.small = 1` in `src/theme/types.ts`), multi-line titles are silently cut to one line. Decision D4 keeps Compact and adds a cue instead of switching the default.

**Files:** `src/components/board/SortableCardItem.tsx`

**Steps:**

- [ ] When the textarea **isn't focused**, measure overflow (`scrollHeight > clientHeight + 1`) on mount, on value change and with a `ResizeObserver` (the column can be resized).
- [ ] When it overflows, render a small "…more" affordance at the textarea's bottom-right (`text-xs`, `tc.textFaint`, with a background matching the card so it masks the cut-off text). Clicking it opens the card details. Expose the full title through `title` on the textarea for hover.
- [ ] Skip this entirely in `dynamic` density (it already grows) and on mobile (titles render as wrapped text).

**Tests:**

- [ ] `src/components/board/__tests__/SortableCardItem.test.tsx`: with mocked `scrollHeight > clientHeight`, the cue renders and opens details; it's absent when the title fits, and absent while focused.

**Acceptance criteria:** A user can always tell when a card has more title text than is shown.

---

## Task 4.10 — CardTypeSection hygiene

**Commit:** `refactor(card-types): reuse select chevron and key type rows by stable id`

**Files:** `src/components/settings/CardTypeSection.tsx`

**Steps:**

- [ ] Replace the inline chevron SVG with `<SelectChevron />` (`src/components/shared/SelectChevron.tsx`).
- [ ] Replace array-index `key`s on type rows with stable keys. Type `id`s are editable, so keep a `useRef<Map<CardType, string>>` (or a parallel array of `crypto.randomUUID()` values kept in step with additions and removals) and key by that.

**Tests:**

- [ ] `src/components/settings/__tests__/CardTypeSection.test.tsx`: editing a type id and then deleting a different row doesn't move focus or lose the edit.

**Acceptance criteria:** No index keys and no duplicated chevron markup in `CardTypeSection.tsx`.

---

## Task 4.11 — Final baselines and review update

**Commit:** `docs: mark ui/ux roadmap complete and refresh visual baselines`

**Steps:**

- [ ] Regenerate the visual baselines (`npm run e2e:snapshot` in the CI container) and review every diff against this phase's intent.
- [ ] In [`ui-ux-design-review.md`](ui-ux-design-review.md), tick every item in the "Unified roadmap" that has shipped.
- [ ] Move the shipped UI/UX items into ROADMAP.md's "shipped" list.

---

## Phase completion

- [ ] All eleven tasks are ticked.
- [ ] `npm run static-checks` and `npm run e2e` pass.
- [ ] Checked by eye in **all 12 themes** (badge contrast and primary button) and at 1280×800 and 390×844.
- [ ] PR opened from `ui-ux/phase-4-polish` with before/after screenshots for card details, Archive, Calendar and a light-theme board.
