# Kanbeasy UI/UX Design Review

**Date:** 2026-12-19
**App version:** `1.53.8` (`package.json`)
**Scope:** Full review of current UI components (`src/`) and visual regression snapshots (`tests-e2e/visual-regression.spec.ts-snapshots/`).
_Note: The existing PNG snapshots reflect `v1.33.0`, so every finding below is verified against the current source code._

> **Update (2026-12-19):** A consolidated assessment combining this review with two Claude Code passes (including live browser testing and screenshots) is appended at the end: [Consolidated Assessment](#consolidated-assessment-three-reviews).

## Executive Summary

Kanbeasy already has a calm, clean visual baseline — generous spacing, restrained surfaces, and coherent theme tokens. What makes the app feel harder to comprehend and use than necessary is **accumulated indirection**:

- Key interactions are hidden behind hover states or differ between desktop and mobile.
- Every button shares the same low-contrast glass style with no clear primary CTA hierarchy.
- Settings open fully collapsed and expose developer-centric defaults and escape-hatch toggles.
- Several small bugs and misleading copy snippets undermine user trust and keyboard usability.

---

## 1. Card & Column Interaction Model (Highest Impact)

### Unify card interaction across desktop and mobile

- **Current state:** On desktop, [SortableCardItem.tsx](../src/components/board/SortableCardItem.tsx#L157-L179) renders a bare inline `<textarea>` with a `hover:resize-y` grip and requires hovering to reveal a tiny `···` button to open details. On mobile, tapping the card opens [CardDetailModal.tsx](../src/components/board/CardDetailModal.tsx).
- **Problem:** Users have two different mental models across viewports, and clicking a card on desktop doesn't open its details. Meanwhile, `cardDensity` defaults to `"small"` (1 row) in [ThemeProvider.tsx](../src/theme/ThemeProvider.tsx#L67-L78), so multi-line card titles silently clip with no visual indicator that more text exists.
- **Recommendation:**
  - Make clicking a card open its detail modal consistently (or make inline editing an explicit click/double-click state instead of an always-live `<textarea>`).
  - Default `cardDensity` to `"dynamic"` (which already uses `fieldSizing: "content"`) so titles remain legible without manual resizing.

### Stop controls from jumping and crowding on hover and mobile

- **Current state:**
  - In [ColumnCardCountBadge.tsx](../src/components/board/ColumnCardCountBadge.tsx#L24), hovering a column slides the count badge left (`group-hover:right-20`) while a floating `Drag | Remove` pill fades into its spot ([Column.tsx](../src/components/board/Column.tsx#L112-L140)). The destructive `X` button sits directly adjacent to the drag grip.
  - In [CardControls.tsx](../src/components/board/CardControls.tsx#L35-L89), 4 tiny `24×24px` (`h-6 w-6`) icon-only buttons are packed into a corner pill. On mobile they stay permanently visible (`opacity-100`) on every card.
- **Problem:** Hover creates unnecessary visual motion and invites accidental column deletion while grabbing to drag. On mobile, `24×24px` targets fall well below the `44×44px` minimum touch target and clutter card headers.
- **Recommendation:**
  - Keep the column count badge stationary beside the column title.
  - Move column actions (Rename, Remove, etc.) into a clean `···` menu, or visually separate the drag handle from Remove.
  - On cards, move Copy and Archive into the card detail modal on mobile (or a single compact menu) so cards stay clean and tap targets are comfortable.

### Move "+ Add card" below the cards, and rethink "+ Paste"

- **Current state:** [Column.tsx](../src/components/board/Column.tsx#L144-L180) places `+ Add card` at the _top_ of every column, and splits it into side-by-side `+ New` / `+ Paste` buttons whenever `copiedCard` is set (which persists with no indicator of _what_ is copied and no clear action).
- **Problem:** The top button pushes cards away from their column heading and breaks natural top-to-bottom reading order.
- **Recommendation:**
  - Place `+ Add card` at the bottom of each column's card list.
  - Show Paste as a subtle secondary action (or inside the column menu) with a tooltip showing the copied card's title.

### Preserve card appearance while dragging

- **Current state:** [BoardDragOverlay.tsx](../src/components/board/BoardDragOverlay.tsx#L19-L28) strips the type badge, checklist progress bar, and due date during drag.
- **Problem:** Drag start and drop cause a jarring visual pop.
- **Recommendation:** Render the same compact card layout (badge, title, progress/due date) inside the drag overlay.

---

## 2. Visual Hierarchy, Layout & Primary Actions

### Introduce a primary button style

- **Current state:** [classNames.ts](../src/theme/classNames.ts#L36) defines `button` and `dangerButton`, but **no primary accent button**. As a result, `Get started!` ([WelcomeModal.tsx](../src/components/WelcomeModal.tsx#L47-L52)), `Restore` ([ArchiveModal.tsx](../src/components/archive/ArchiveModal.tsx#L142-L150)), and `Export` look identical to passive toolbar controls.
- **Recommendation:** Add a `primaryButton` token (`bg-accent text-white`) and reserve it for the single main action in modals and empty states.

### Reserve red for irreversible actions

- **Current state:** [CardDetailModal.tsx](../src/components/board/CardDetailModal.tsx#L183-L191) styles **Archive card** with `tc.dangerButton` (red outline), even though archiving is reversible.
- **Recommendation:** Use neutral styling for Archive, and reserve red strictly for **Delete permanently** and **Clear** actions so danger cues remain meaningful.

### Align header width with the board & slim down "Add Column"

- **Current state:**
  - [Header.tsx](../src/components/Header.tsx#L41) constrains content to `max-w-6xl`, while [Board.tsx](../src/components/board/Board.tsx#L53) runs full width (`mx-auto p-6`). On wide screens, the header logo floats inward relative to the first column.
  - With `w-80` columns plus the large dashed `w-full max-w-80` [AddColumn.tsx](../src/components/board/AddColumn.tsx#L7) box, a 3-column board overflows a 1280px viewport and clips at the right edge.
- **Recommendation:** Match the header container width to the board, and either narrow columns slightly (e.g., `w-72`) or use a slimmer `+ Add column` affordance so a 3-column board fits cleanly on standard laptop screens without horizontal scrolling.

### Remove double-bordered wrappers in List & Calendar views

- **Current state:** Both [ListView.tsx](../src/components/ListView.tsx#L80-L82) and [CalendarView.tsx](../src/components/CalendarView.tsx#L384) wrap a bordered table/grid inside an extra bordered `bg-surface p-3` container.
- **Recommendation:** Drop the outer wrapper border/padding so the table and calendar grid sit cleanly on their single container.

---

## 3. Simplifying Settings, Defaults & Feature Jargon

### Replace developer-specific default card types

- **Current state:** [cardTypes.ts](../src/constants/cardTypes.ts#L64) defaults every new board to `DEFAULT_PRESET_ID = "development"` (11 git-commit prefixes: `feat`, `fix`, `refactor`, `chore`, `ci`, `revert`, etc.), while [WelcomeModal.tsx](../src/components/WelcomeModal.tsx) introduces Kanbeasy as a general task board.
- **Recommendation:** Default to a smaller general preset (or none, with optional labels/types) so first-time users aren't greeted with `feat-1` and `chore-2` jargon.

### Make Settings discoverable and trim escape-hatch toggles

- **Current state:**
  - [SettingsModal.tsx](../src/components/settings/SettingsModal.tsx#L25-L36) opens with all 4 accordion sections **collapsed** (`defaultOpen = false`), greeting users with 4 empty rows.
  - In [ThemeSection.tsx](../src/components/settings/ThemeSection.tsx#L106-L154), the 4 **Card density** buttons are icon-only with no visible labels or tooltips.
  - [BoardSettingsSection.tsx](../src/components/settings/BoardSettingsSection.tsx) mixes genuine preferences with escape hatches (`Hold to drag`, `Compact header`, `Accent gradient`, `Column resizing`, `Lock column order`, `Keyboard shortcuts`). Notably, **`keyboardShortcutsEnabled` defaults to `false`** ([ThemeProvider.tsx](../src/theme/ThemeProvider.tsx#L140-L143)), hiding `⌘K` from everyone unless they dig into Preferences.
- **Recommendation:**
  - Open `Appearance` by default (or present clean flat sections instead of collapsed accordions).
  - Add tooltips or short visible labels to the Card density buttons.
  - Enable `keyboardShortcutsEnabled` by default so `⌘K` works out of the box without clutter.
  - Audit whether all layout/interaction toggles still need to exist once defaults improve.

### Protect destructive actions in Settings

- **Current state:**
  - [DataSection.tsx](../src/components/settings/DataSection.tsx#L179-L199) stacks three red buttons (`Clear board data`, `Clear settings`, `Clear all data`) with **no confirmation dialog**.
  - [CardTypeSection.tsx](../src/components/settings/CardTypeSection.tsx#L28-L33) immediately wipes `cardTypes` to `[]` when a user selects `Custom` in the preset dropdown.
- **Recommendation:**
  - Gate all `Clear` actions behind the existing `ConfirmDialog`.
  - Selecting `Custom` should preserve the currently selected types as a starting point for editing.

### Tighten the Welcome modal copy

- **Current state:** [WelcomeModal.tsx](../src/components/WelcomeModal.tsx#L32-L46) presents two dense paragraphs explaining Kanban, even though the starter board in [BoardProvider.tsx](../src/board/BoardProvider.tsx#L28-L120) already demonstrates columns, cards, checklists, and due dates.
- **Recommendation:** Cut the copy to 2 short sentences (or let the populated starter board speak for itself) and use a primary button for `Get started!`.

---

## 4. Specific Usability Bugs, Accessibility & Copy Issues

| Location                                                                                                                                | Issue                                                                                                                                                                                                                                               | Recommended Fix                                                                                                                                                                                                                 |
| --------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [AnalyticsModal.tsx](../src/components/analytics/AnalyticsModal.tsx#L45-L49)                                                            | Copy states **"Reordering columns resets all data."** — alarming and inaccurate (it only affects positional metrics, not board data). Also uses a 4-line disclaimer above the metrics.                                                              | Rewrite concisely to explain that metrics compare the first and last column, or move details into an info tooltip. Switch ALL-CAPS labels in [MetricCard.tsx](../src/components/analytics/MetricCard.tsx#L21) to sentence case. |
| [CommandPalette.tsx](../src/components/CommandPalette.tsx#L64)                                                                          | `Open archive` remains enabled when the archive is empty and triggers `.click()` on the disabled header button — **silently doing nothing**.                                                                                                        | Disable when `archive.length === 0` (matching the header), or pass direct modal-open callbacks instead of querying DOM buttons.                                                                                                 |
| [Modal.tsx](../src/components/shared/Modal.tsx#L40-L44) & [DescriptionField.tsx](../src/components/board/DescriptionField.tsx#L96-L103) | Pressing `Escape` while editing a card's title or description inside `CardDetailModal` bubbles to `Modal`'s `window` keydown listener and **closes the entire modal** instead of cancelling the edit.                                               | Call `e.stopPropagation()` on `Escape` inside inline edit inputs/textareas and ignore prevented events in `Modal`. Also implement actual focus trapping and restoration to match `Modal`'s JSDoc.                               |
| [CardDetailModal.tsx](../src/components/board/CardDetailModal.tsx#L94-L103)                                                             | Checklist progress renders _below_ the `+ Add checklist item` button, visually detaching it from the checklist inside the description preview.                                                                                                      | Render progress directly above or with the checklist area, and clarify that checklist items are stored in the description (or separate them conceptually).                                                                      |
| [SearchInput.tsx](../src/components/SearchInput.tsx#L31-L39)                                                                            | Hardcoded padding classes (`pr-25`, `pr-23`, `pr-18`, `pr-22`) for match count can clip/overlap input text; [useCardSearch.ts](../src/board/useCardSearch.ts#L16) silently ignores 1-character queries; `Escape` does not close the filter popover. | Use a flex container with the input and match badge side-by-side. Dim non-matching cards on the board so matches stand out. Show a brief hint for 1-character queries and close the popover on `Escape`.                        |
| [Header.tsx](../src/components/Header.tsx#L61-L82) & [ViewToggle.tsx](../src/components/ViewToggle.tsx#L35-L40)                         | Disabled `Analytics` / `Archive` buttons in the header have no explanation tooltip (unlike `ViewToggle`). Disabling `List` / `Calendar` hides their existing empty states.                                                                          | Add tooltips to disabled header buttons, or allow opening views/modals to show helpful empty states.                                                                                                                            |
| [ArchiveTableRow.tsx](../src/components/archive/ArchiveTableRow.tsx#L29)                                                                | Desktop archive rows display `#6` instead of `CardTypeBadge` (`feat-6`), unlike mobile archive, Board, List, Calendar, and Card Details.                                                                                                            | Reuse `<CardTypeBadge />` for consistency across all views.                                                                                                                                                                     |
| [ListView.tsx](../src/components/ListView.tsx#L126-L130)                                                                                | Table rows use `<tr onClick>` without keyboard focus/activation (`tabIndex`, `Enter`/`Space`, or button), and the `Type` column repeats what `#` already encodes.                                                                                   | Make rows keyboard accessible and consider sorting or simplifying redundant columns.                                                                                                                                            |
| [CalendarView.tsx](../src/components/CalendarView.tsx#L261-L270)                                                                        | Full monospace `feat-3` badges consume ~40% of each day cell, heavily truncating titles; completed cards look identical to active ones.                                                                                                             | Use a compact colored dot beside the title in day cells, and visually mute/strikethrough cards in the final column.                                                                                                             |
| [BoardProvider.tsx](../src/board/BoardProvider.tsx#L22-L26)                                                                             | `daysFromNow()` uses `.toISOString().slice(0, 10)` (UTC), which can shift dates by a day in negative timezones compared to local `T00:00` parsing in `DueDateBadge`.                                                                                | Format dates using local `getFullYear()`, `getMonth()`, and `getDate()`.                                                                                                                                                        |
| [CardTypeSection.tsx](../src/components/settings/CardTypeSection.tsx#L146-L159)                                                         | Uses an inline SVG chevron instead of the shared `<SelectChevron />` component, and uses array index as React `key`.                                                                                                                                | Reuse `<SelectChevron />` and key rows by a stable ID.                                                                                                                                                                          |

---

## Suggested Implementation Roadmap

### Phase 1 — Quick wins (low risk, immediate clarity)

- [ ] Rewrite misleading Analytics copy ("Reordering columns resets all data.") and switch metric labels to sentence case.
- [ ] Fix `Escape` propagation in `Modal` + `DescriptionField` / inline edits inside modals.
- [ ] Add `ConfirmDialog` to `Clear board data`, `Clear settings`, and `Clear all data` in `DataSection`.
- [ ] Fix `CommandPalette`'s `open-archive` action (disable when empty or use direct modal state callbacks).
- [ ] Prevent `Custom` card type preset from wiping existing types.
- [ ] Open `Appearance` section by default in `SettingsModal` and add labels/tooltips to Card density buttons.
- [ ] Fix `daysFromNow()` timezone bug in `BoardProvider`, reuse `<CardTypeBadge />` in `ArchiveTableRow`, and reuse `<SelectChevron />` in `CardTypeSection`.

### Phase 2 — Visual hierarchy & layout pass

- [ ] Add `tc.primaryButton` token and apply it to primary CTAs (`WelcomeModal`, `ArchiveModal`, empty states).
- [ ] Switch `CardDetailModal` "Archive card" from `dangerButton` to neutral styling.
- [ ] Align `Header` width with `Board`, narrow columns or slim `AddColumn` so 3 columns fit cleanly at 1280px.
- [ ] Remove double-bordered outer wrappers in `ListView` and `CalendarView`.
- [ ] Tighten `WelcomeModal` copy and fix `SearchInput` padding / Escape handling / non-match dimming.
- [ ] Simplify `CalendarView` day pills (colored dot + title, dim completed cards) and add keyboard accessibility to `ListView` rows.
- [ ] Reposition `ChecklistProgress` in `CardDetailModal` closer to the checklist itself.

### Phase 3 — Core interaction simplification

- [ ] Default `cardDensity` to `"dynamic"` and `keyboardShortcutsEnabled` to `true`.
- [ ] Default new boards away from the `development` git-prefix card type preset.
- [ ] Keep `ColumnCardCountBadge` stationary and separate column Drag from Remove.
- [ ] Move `+ Add card` to the bottom of each column and make Paste a secondary action with copied-title tooltip.
- [ ] Simplify `CardControls` on mobile to meet 44×44px touch targets.
- [ ] Unify clicking a card to open `CardDetailModal` across desktop and mobile, and render a full preview in `BoardDragOverlay`.
- [ ] Add tooltips (or empty states) for disabled Header / ViewToggle actions.
- [ ] Audit remaining toggles in `BoardSettingsSection` and `ThemeSection` once defaults are simplified.

---

## Consolidated Assessment (three reviews)

**Date:** 2026-12-19 · **App version:** `1.53.8` · **Author:** Claude Code (third pass)

This section merges three independent passes:

| Pass                              | Method                                                                                                | Strength                                                |
| --------------------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| **A**: Antigravity (above)        | Source reading + stale `v1.33.0` snapshots                                                            | Bugs, inconsistencies, a11y details                     |
| **C1**: Claude Code, first review | Live app at 1440px and 390px, plus source                                                             | Information architecture, comprehension, what to remove |
| **C3**: Claude Code, this pass    | Live app at 1280×800 and 390×844, dark + light, every view and modal; claims re-tested in the browser | Verification, plus issues only visible at runtime       |

Tags in this section mark the source of each item, e.g. `[A]`, `[C1]`, `[C3]`, or `[A+C1]` when both found it.

### Overall verdict

Kanbeasy is **well built and visually coherent, but it has outgrown its own promise**. The roadmap tagline is "an ultra simple task organizer". The shipped product has 3 views, 12 themes, 2 modal dashboards (Analytics, Archive), card types with presets, a command palette, an owl, and 12 settings toggles/controls. Each feature is reasonable. Together, with nothing ranked above anything else, they make a simple app feel busy.

The core board is good: clean columns, a clear "+ Add card" affordance, a strong mobile tab pattern, and thoughtful theming. The problems sit **around** the board, in three groups:

1. **Too much equal-weight chrome.** Seven header controls look identical, and settings expose escape hatches as if they were features.
2. **Hidden or disabled instead of explained.** Hover-only card controls, greyed-out buttons with hover-only reasons, and a command palette that is off by default and so invisible.
3. **Trust gaps.** Escape discards the whole card modal, destructive "Clear" buttons don't confirm, choosing "Custom" wipes your types, and nothing gives feedback when you archive.

The fastest route to "simpler and easier to comprehend" is **subtraction and defaults**, not more polish. Fix the trust bugs first (they're small), then remove and consolidate, then rework interactions.

### Scorecard

| Dimension                | Rating        | Notes                                                                       |
| ------------------------ | ------------- | --------------------------------------------------------------------------- |
| Visual design & theming  | 🟢 Strong     | Calm, consistent tokens; light and dark both clean                          |
| Core board interaction   | 🟢 Good       | Drag, add and edit are fast; hover-dependence is the weak spot              |
| Mobile                   | 🟢 Good       | Column tabs are the best navigation in the app; touch targets are too small |
| First-run comprehension  | 🟡 Fair       | Welcome copy contradicts the seeded board; `feat-1` jargon                  |
| Information architecture | 🟡 Fair       | Flat header, collapsed settings, overlapping views                          |
| Consistency              | 🟡 Fair       | 3–4 content widths; `#4` vs `chore-4` across views                          |
| Accessibility            | 🔴 Needs work | No focus trap; type badges fail contrast; mouse-only list rows              |
| Trust & safety           | 🔴 Needs work | Escape bug, unconfirmed Clear, preset wipe, silent archive                  |

### Screenshots (this pass)

All captured from a fresh isolated browser profile on the local dev server. Files are in [`ui-ux-review-screenshots/`](ui-ux-review-screenshots/).

| #   | View                                                                                      | What it shows                                                                             |
| --- | ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| 01  | [Welcome @1280](ui-ux-review-screenshots/01-welcome-1280.png)                             | Two dense paragraphs; "add a column" while three columns already exist                    |
| 02  | [Board @1280](ui-ux-review-screenshots/02-board-1280.png)                                 | Header left edge ≠ board left edge; "Add Column" clipped at the right                     |
| 03  | [Card controls (focused)](ui-ux-review-screenshots/03-card-controls-focused.png)          | Four-icon pill overlays the title textarea; column badge has slid left                    |
| 04  | [Card detail](ui-ux-review-screenshots/04-card-detail.png)                                | Long form; red Archive button; "feat-1 Card Details" title                                |
| 05  | [List view](ui-ux-review-screenshots/05-list-view.png)                                    | Third content width; double border; `#` and Type repeat each other                        |
| 06  | [Calendar](ui-ux-review-screenshots/06-calendar-view.png)                                 | Badge truncates title; last week cut off at 800px height                                  |
| 07  | [Analytics](ui-ux-review-screenshots/07-analytics.png)                                    | 4-line disclaimer; ALL-CAPS labels; `#4` IDs                                              |
| 08  | [Archive](ui-ux-review-screenshots/08-archive.png)                                        | No per-row restore; title truncated despite free space                                    |
| 09  | [Settings (default)](ui-ux-review-screenshots/09-settings-collapsed.png)                  | All four sections collapsed                                                               |
| 10  | [Settings: Preferences + Data](ui-ux-review-screenshots/10-settings-preferences-data.png) | 5 of 6 toggles off by default; "Persistent storage: Not granted"; unconfirmed red buttons |
| 11  | [Board, light mode](ui-ux-review-screenshots/11-board-light.png)                          | Clean overall; green `feat` badge contrast ≈ 2.3:1                                        |
| 12  | [Mobile menu](ui-ux-review-screenshots/12-mobile-menu.png)                                | Search is behind the hamburger (2 taps)                                                   |
| 13  | [Mobile board](ui-ux-review-screenshots/13-mobile-board.png)                              | Tabs work well; card icon buttons are 24×24px                                             |

### Verified in the browser this pass

These were measured or reproduced live, not inferred from code:

| Finding                                                | Evidence                                                           | Source |
| ------------------------------------------------------ | ------------------------------------------------------------------ | ------ |
| Escape in the card title closes the whole detail modal | Reproduced: modal unmounted after Escape in `card-detail-title`    | [A]    |
| No focus trap in `Modal`                               | Tab from the last control ("Archive card") moved focus to `<body>` | [A]    |
| Board overflows at 1280px                              | Scroller `scrollWidth` 1328 vs `clientWidth` 1232                  | [A+C1] |
| Header and board misaligned                            | Title at x=80, first column at x=24 (1280px)                       | [A+C1] |
| `⌘K` does nothing by default                           | Palette didn't open; the shortcut hint is hidden                   | [A]    |
| Settings open fully collapsed                          | All four `aria-expanded="false"`                                   | [A]    |
| Card action buttons are 24×24px on mobile              | Measured `card-copy-0` at 390px                                    | [A]    |
| Archive IDs inconsistent                               | Archive shows `#2`; board shows `chore-2`                          | [A]    |

### New findings from this pass `[C3]`

1. **Four different content widths.** Header content is `max-w-6xl` (x=80), the board is full-bleed (x=24), the List table is centered and narrower (x=166), and Calendar is full-bleed again. Switching views makes the page jump. Pick one container and use it everywhere.
2. **Card hover controls cover the title.** The four-icon pill sits on top of the title textarea's right side, so longer titles run underneath the buttons while you're editing (screenshot 03).
3. **No feedback system anywhere.** No `toast` and no `aria-live` region exists in `src/components`. Archiving a card makes it vanish with no message and no "Undo", and the Archive button quietly turns on. One small toast component with an Undo action would cover archive, paste, import, clear, and column removal.
4. **Confirmation rules are inverted.** Permanently deleting archived cards _does_ use `ConfirmDialog`. "Clear all data" and "Clear settings" (the more destructive actions) don't. "Clear board" is technically undoable through the undo stack, but nothing tells the user that.
5. **"Persistent storage: Not granted"** shows up in Data as a status with no explanation and no action. For a local-only app, that reads as "your data might be lost". Either add a "Keep my data safe" button that calls `navigator.storage.persist()` with a one-line explanation, or remove the line.
6. **List view earns little.** It can't sort (no `aria-sort` or header buttons), rows can't be reached by keyboard (`tabIndex -1`), and it shows the same data as the board. Either give it a reason to exist (sorting by due date or type, bulk actions) or cut it. Cutting it removes a toggle option, an empty state, and a set of disabled-state rules.
7. **Calendar overflows the viewport.** At 1280×800 the last week row is cut off, so you scroll to see the end of the month.
8. **Analytics uses `#n` IDs too.** The per-card tables show `#4 Set up the repo`; the board shows `chore-4`. That's a second instance of the Archive inconsistency.
9. **Archive's main task takes two steps.** Restoring one card means ticking a checkbox and then pressing the toolbar "Restore". Add a per-row Restore action and keep the checkboxes for bulk use. The title column also truncates ("Write document…") while the timestamp column has room to spare. Use a relative date ("2h ago") to free up space.
10. **Card type colors fail contrast in light mode.** The green `feat` badge measures about **2.3:1** against its background (WCAG AA needs 4.5:1). Type colors are fixed hex values that don't adapt per theme. Use darker text in light mode, or a colored dot plus neutral text.
11. **Mobile search takes two taps.** It's inside the hamburger menu. On a phone, search is a primary action. A search icon in the top bar would do it.

### Where the reviews disagreed, and the resolution

| Topic                   | [A] said                             | [C1] said                                  | Recommendation                                                                                                                                                                           |
| ----------------------- | ------------------------------------ | ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Card density default    | Switch to `"dynamic"`                | Keep Compact (ROADMAP chose it on purpose) | **Keep Compact**, add a visible clamp cue (ellipsis) when a title overflows. Fixes the clipping without making columns uneven.                                                           |
| Keyboard shortcuts      | Enable by default                    | Keep off, or on without the floating pill  | **Always on, remove the toggle and the floating pill.** Mention `⌘K` in the search placeholder or a "?" help popover. One fewer setting, one less floating element.                      |
| Disabled header buttons | Add tooltips                         | Hide when empty                            | **Hide Archive until it has items. Let Analytics and Calendar open into an empty state** that explains what to do. Tooltips never appear on touch.                                       |
| Card click behavior     | Click card → open details everywhere | Keep inline editing                        | **Keep the inline title edit. Make the rest of the card (ID badge, footer, padding) open details**, and replace the 4-button pill with one `⋯` menu. Keeps speed, gains discoverability. |
| Primary button          | Add `bg-accent text-white`           | Agree, but watch contrast                  | **Add it with a per-theme "on-accent" color** checked against all 12 themes, one per modal at most.                                                                                      |
| When to audit toggles   | Last (Phase 3)                       | Early                                      | **Early.** Several toggles (compact header, hold-to-drag, lock column order) only exist to patch problems this plan fixes. Removing them is cheaper than maintaining them.               |

### What not to change

- **Mobile column tabs with counts.** They're the clearest navigation in the app.
- **The dashed "+ Add card" style.** It reads as an action, not content (just move it to the bottom).
- **Undo/redo.** It's a real safety net; it just needs to be announced (toast) and offered at the moment of loss.
- **The theme system.** It's solid. Show fewer themes up front, but don't remove the token architecture.

### Unified roadmap

This supersedes the three-phase roadmap above, keeping all its items. Ordering principle: **trust → subtract → restructure → polish.**

**Implementation plans:** Each phase has a detailed, agent-ready plan with files, steps, tests and acceptance criteria. Start with the [implementation guide](ui-ux-implementation-guide.md), which holds the shared rules and the full decision record.

| Phase           | Plan                                                           |
| --------------- | -------------------------------------------------------------- |
| 1 — Trust fixes | [`ui-ux-phase-1-trust-fixes.md`](ui-ux-phase-1-trust-fixes.md) |
| 2 — Subtract    | [`ui-ux-phase-2-subtract.md`](ui-ux-phase-2-subtract.md)       |
| 3 — Restructure | [`ui-ux-phase-3-restructure.md`](ui-ux-phase-3-restructure.md) |
| 4 — Polish      | [`ui-ux-phase-4-polish.md`](ui-ux-phase-4-polish.md)           |

**Decisions (2026-12-19, with the project owner):**

- **List view is improved, not removed:** sortable headers, keyboard-reachable rows, no redundant Type column.
- **New boards start with no card types.** Types are opt-in; existing users keep theirs.
- **Five settings are removed:** Compact header, Accent gradient, Hold to drag, Lock column order, and the Keyboard shortcuts toggle (⌘K is always on).

#### Phase 1: Trust fixes (small, low risk, ship first)

- [ ] Stop Escape from closing `CardDetailModal` while editing the title or description (`useInlineEdit`, `DescriptionField`); add a real focus trap and focus restore to `Modal`. `[A, verified C3]`
- [ ] Confirm `Clear board data`, `Clear settings` and `Clear all data` with `ConfirmDialog`. `[A]`
- [ ] Selecting `Custom` keeps the current types as a starting point instead of wiping them. `[A]`
- [ ] Fix `CommandPalette` `open-archive` (disable when empty; call the modal setter directly instead of `querySelector().click()`). `[A]`
- [ ] Rewrite the Analytics disclaimer (drop "Reordering columns resets all data"); use sentence-case labels. `[A]`
- [ ] Add a minimal toast with **Undo** for archive, column removal, clear and import. `[C3]`
- [ ] Explain or act on "Persistent storage: Not granted". `[C3]`

#### Phase 2: Subtract (biggest simplicity gain)

- [ ] Header: keep search and view switcher; move Analytics and Archive into a `⋯` menu next to Settings. Then remove the "Compact header" setting. `[C1]`
- [ ] Remove the settings toggles that patch UI problems: Compact header, Accent gradient, Hold to drag vs Lock column order (merge into one, or drop). Make keyboard shortcuts always on, with no toggle and no floating pill. `[A+C1+C3]`
- [ ] Decide on List view: add sorting and keyboard access, or remove it. `[C3]`
- [ ] Show 3–4 themes with a "More themes" disclosure; open Settings with Appearance expanded, or use flat sections. `[A+C1]`
- [ ] Default card types to none, or a neutral preset; reseed the starter board without `feat`/`chore`. `[A+C1]`
- [ ] Rewrite the welcome modal as 3 short how-to lines that match the seeded board. `[A+C1]`

#### Phase 3: Restructure layout and interaction

- [ ] One content container for header, board, list and calendar. `[A+C1+C3]`
- [ ] Slim "+ Add column" strip; board fits 3 columns at 1280px. `[A+C1]`
- [ ] "+ Add card" at the bottom of each column; Paste as a secondary action with a copied-title tooltip. `[A+C1]`
- [ ] Replace hover pills with one always-visible `⋯` menu per card and per column; keep the count badge still; move column Remove into the menu. Touch targets ≥ 44px. `[A+C1+C3]`
- [ ] Card click: inline title edit stays; the rest of the card opens details. `[resolved]`
- [ ] Hide Archive when empty; Analytics and Calendar open into helpful empty states. `[resolved]`
- [ ] Mobile: search icon in the top bar instead of inside the menu. `[C3]`

#### Phase 4: Polish and consistency

- [ ] One ID format everywhere (`<CardTypeBadge />` in Archive and Analytics tables). `[A+C3]`
- [ ] Type-badge colors pass 4.5:1 in light themes (theme-aware text or dot + neutral label). `[C3]`
- [ ] `tc.primaryButton` with per-theme on-accent colors; Archive styled neutral, not red. `[A+C1]`
- [ ] Card detail: title as the heading, then a compact Column · Due date · Type row, then Description; quiet Archive link; one-line metadata. `[C1]`
- [ ] Archive: per-row Restore, relative dates, untruncated titles. `[C3]`
- [ ] Calendar: dot + title pills, muted done cards, fits the viewport; remove double borders in List and Calendar. `[A+C3]`
- [ ] Drag overlay keeps badge, progress and due date. `[A]`
- [ ] Search: flex layout for the match count, Escape closes the filter, hint for 1-character queries; consistent disabled opacity. `[A+C1]`
- [ ] `daysFromNow()` uses local dates; `<SelectChevron />` and stable keys in `CardTypeSection`. `[A]`

### Implementation notes

- **Removing a setting changes stored data.** Per `CLAUDE.md`, bump the export `version` in `src/utils/exportBoard.ts` and add a migration in `src/utils/importBoard.ts` that drops or maps the removed keys, so older exports still import.
- **Visual regression baselines are stale** (`v1.33.0`). Regenerate them (`npm run e2e:snapshot`) _after_ Phase 3, then rely on them for Phase 4.
- **Each Phase 1 item is a separate `fix:` commit** with a test. The Escape and focus-trap fixes need a component test in `Modal`/`CardDetailModal`, and the Clear confirmations need an e2e case.
- The screenshots in `docs/ui-ux-review-screenshots/` total ≈ 2.9 MB. Keep them for this review, or move them out of the repo before the next release if size matters.
