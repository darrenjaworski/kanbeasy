import { renderHook, act } from "@testing-library/react";
import { ThemeProvider } from "../ThemeProvider";
import { useTheme } from "../useTheme";
import { STORAGE_KEYS } from "../../constants/storage";
import { CARD_TYPE_PRESETS } from "../../constants/cardTypes";
import { describe, it, expect } from "vitest";
import type { ReactNode } from "react";
import { seedKv } from "../../utils/db";

function wrapper({ children }: { children: ReactNode }) {
  return <ThemeProvider>{children}</ThemeProvider>;
}

describe("card type preset defaults", () => {
  it("starts with no types and the none preset when nothing is stored", () => {
    const { result } = renderHook(() => useTheme(), { wrapper });

    expect(result.current.cardTypePresetId).toBe("none");
    expect(result.current.cardTypes).toEqual([]);
  });

  it("keeps an existing development preset and its types", () => {
    seedKv(STORAGE_KEYS.CARD_TYPE_PRESET, "development");
    const { result } = renderHook(() => useTheme(), { wrapper });

    expect(result.current.cardTypePresetId).toBe("development");
    expect(result.current.cardTypes).toEqual([
      ...CARD_TYPE_PRESETS.find((p) => p.id === "development")!.types,
    ]);
  });

  it("loads the none preset and no types when explicitly stored", () => {
    seedKv(STORAGE_KEYS.CARD_TYPE_PRESET, "none");
    const { result } = renderHook(() => useTheme(), { wrapper });

    expect(result.current.cardTypePresetId).toBe("none");
    expect(result.current.cardTypes).toEqual([]);
  });

  it("switches to the none preset", () => {
    seedKv(STORAGE_KEYS.CARD_TYPE_PRESET, "development");
    const { result } = renderHook(() => useTheme(), { wrapper });

    act(() => result.current.setCardTypePresetId("none"));
    expect(result.current.cardTypePresetId).toBe("none");
  });
});
