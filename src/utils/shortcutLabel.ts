/** True on Apple platforms, where shortcuts use ⌘ rather than Ctrl. */
function isApplePlatform(): boolean {
  return /Mac|iPhone|iPad/.test(navigator.userAgent);
}

/** The command palette shortcut as this platform writes it: "⌘K" or "Ctrl+K". */
export function commandPaletteShortcut(): string {
  return isApplePlatform() ? "⌘K" : "Ctrl+K";
}
