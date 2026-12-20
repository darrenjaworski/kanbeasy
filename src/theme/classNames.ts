/**
 * Centralized theme class tokens.
 *
 * Base tokens are individual color/interaction patterns.
 * Composites combine base tokens for common element types.
 * Components keep structural classes (sizes, padding, rounded, flex)
 * and reference these tokens for colors.
 */

// ── Base tokens ──────────────────────────────────────────

const border = "border-black/10 dark:border-white/10";
const borderSubtle = "border-black/5 dark:border-white/10";
const text = "text-black/80 dark:text-white/80";
const textMuted = "text-black/70 dark:text-white/70";
const textFaint = "text-black/60 dark:text-white/60";
const textHover = "hover:text-black dark:hover:text-white";
const glass = "bg-white/60 dark:bg-black/20";
const bgHover =
  "hover:bg-black/10 dark:hover:bg-white/10 active:bg-black/15 dark:active:bg-white/15";
const focusRing =
  "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent";
const separator = "bg-black/10 dark:bg-white/10";
const pressed = "bg-black/10 dark:bg-white/10";
const glassSubtle = "bg-white/40 dark:bg-black/10";
const glassOpaque = "bg-white/80 dark:bg-black/30";
const placeholder = "placeholder:text-black/40 dark:placeholder:text-white/40";
const borderHover = "hover:border-black/20 dark:hover:border-white/20";
const error = "text-red-600 dark:text-red-400";
const codeBg = "bg-black/10 dark:bg-white/10";
const searchHighlight = "ring-2 ring-accent/60 bg-accent/5 dark:bg-accent/10";

// ── Composites ───────────────────────────────────────────

const button = `border ${border} ${glass} text-sm ${bgHover} transition-colors ${text} ${textHover}`;
const select = `${glass} w-full rounded-md border ${border} px-3 py-2 text-sm ${text} ${focusRing} appearance-none pr-8 cursor-pointer`;
const dangerButton = `border border-red-400 ${glass} text-sm hover:bg-red-100 dark:hover:bg-red-900 active:bg-red-200 dark:active:bg-red-800 transition-colors text-red-700 dark:text-red-300 hover:text-red-900 dark:hover:text-red-100`;
const iconButton = `inline-flex items-center justify-center ${bgHover} ${focusRing} ${text} ${textHover}`;
const buttonGroup = `inline-flex items-center overflow-hidden border ${border} ${glass}`;
const input = `bg-transparent border-0 outline-hidden ${focusRing}`;
/** Solid floating surface for menus and popovers (matches modals) */
const popover = `rounded-lg border ${border} bg-surface ${text} shadow-lg`;
const tooltip = `${glassOpaque} backdrop-blur-md border ${border} ${text} text-xs font-medium`;

// ── Exported object ──────────────────────────────────────

export const tc = {
  // Base tokens
  border,
  borderSubtle,
  text,
  textMuted,
  textFaint,
  textHover,
  glass,
  bgHover,
  focusRing,
  separator,
  pressed,
  glassSubtle,
  glassOpaque,
  popover,
  placeholder,
  borderHover,
  error,
  codeBg,
  searchHighlight,

  // Composites
  button,
  select,
  dangerButton,
  iconButton,
  buttonGroup,
  input,
  tooltip,
} as const;

/** Shared page layout. Every view and the header use the same edges. */
export const layout = {
  /** Horizontal page padding, full width (no max-width), so edges line up across views. */
  page: "w-full px-4 sm:px-6",
} as const;
