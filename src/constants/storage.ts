/**
 * IndexedDB key-value storage keys used throughout the application.
 * Centralized to ensure consistency and make changes easier.
 */

export const STORAGE_KEYS = {
  /** Board state (columns and cards) */
  BOARD: "kanbeasy:board",

  /** Theme preference (light/dark) */
  THEME: "kanbeasy:theme",

  /** Card density setting (small/medium/large) */
  CARD_DENSITY: "kanbeasy:cardDensity",

  /** Column resizing feature flag */
  COLUMN_RESIZING_ENABLED: "kanbeasy:columnResizingEnabled",

  /** Delete column warning preference */
  DELETE_COLUMN_WARNING: "kanbeasy:deleteColumnWarning",

  /** Theme preference (light/dark/system) */
  THEME_PREFERENCE: "kanbeasy:themePreference",

  /** Owl mode easter egg */
  OWL_MODE_ENABLED: "kanbeasy:owlModeEnabled",

  /** View mode preference (board/list) */
  VIEW_MODE: "kanbeasy:viewMode",

  /** Next auto-increment card number counter */
  NEXT_CARD_NUMBER: "kanbeasy:nextCardNumber",

  /** Active card type preset ID */
  CARD_TYPE_PRESET: "kanbeasy:ticketTypePreset",

  /** Custom card types JSON */
  CARD_TYPES: "kanbeasy:ticketTypes",

  /** Default card type for new cards */
  DEFAULT_CARD_TYPE: "kanbeasy:defaultTicketType",

  /** Settings section open/closed states (JSON object) */
  SETTINGS_SECTIONS: "kanbeasy:settingsSections",

  /** Whether the user has seen the welcome modal */
  HAS_SEEN_WELCOME: "hasSeenWelcome",
} as const;

/** Keys for settings that no longer exist. Removed from the device on load. */
export const LEGACY_SETTING_KEYS = [
  "kanbeasy:compactHeader",
  "kanbeasy:accentGradientEnabled",
  "kanbeasy:holdToDragEnabled",
  "kanbeasy:columnOrderLocked",
  "kanbeasy:keyboardShortcutsEnabled",
] as const;
