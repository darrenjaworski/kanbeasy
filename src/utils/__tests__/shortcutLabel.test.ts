import { afterEach, describe, expect, it, vi } from "vitest";
import { commandPaletteShortcut } from "../shortcutLabel";

function mockUserAgent(userAgent: string) {
  vi.spyOn(navigator, "userAgent", "get").mockReturnValue(userAgent);
}

describe("commandPaletteShortcut", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15",
    "Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)",
  ])("uses ⌘K on Apple platforms (%s)", (ua) => {
    mockUserAgent(ua);
    expect(commandPaletteShortcut()).toBe("⌘K");
  });

  it.each([
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36",
  ])("uses Ctrl+K elsewhere (%s)", (ua) => {
    mockUserAgent(ua);
    expect(commandPaletteShortcut()).toBe("Ctrl+K");
  });
});
