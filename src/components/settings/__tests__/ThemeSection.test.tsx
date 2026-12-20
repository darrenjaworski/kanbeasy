import "@testing-library/jest-dom";
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { ThemeProvider } from "../../../theme/ThemeProvider";
import { ThemeSection } from "../ThemeSection";
import { STORAGE_KEYS } from "../../../constants/storage";
import { seedKv } from "../../../utils/db";

function renderThemeSection() {
  return render(
    <ThemeProvider>
      <ThemeSection />
    </ThemeProvider>,
  );
}

function themeTiles() {
  return screen.getAllByRole("button", { name: /theme$/i });
}

describe("ThemeSection", () => {
  it("shows the first three themes and a More themes button", () => {
    renderThemeSection();

    expect(themeTiles()).toHaveLength(3);
    expect(
      screen.getByRole("button", { name: "More themes (3)" }),
    ).toBeInTheDocument();
  });

  it("expands to every theme and collapses back", () => {
    renderThemeSection();

    fireEvent.click(screen.getByRole("button", { name: "More themes (3)" }));
    expect(themeTiles()).toHaveLength(6);
    expect(
      screen.getByRole("button", { name: "Show fewer themes" }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Show fewer themes" }));
    expect(themeTiles()).toHaveLength(3);
  });

  it("keeps the active theme visible when it is not in the first three", () => {
    seedKv(STORAGE_KEYS.THEME, "light-sage");
    renderThemeSection();

    // First three plus the active theme (light-sage)
    expect(themeTiles()).toHaveLength(4);
    expect(
      screen.getByRole("button", { name: "More themes (2)" }),
    ).toBeInTheDocument();
  });

  it("selects a theme when clicked", () => {
    renderThemeSection();

    fireEvent.click(screen.getByRole("button", { name: /stone theme/i }));
    expect(
      screen.getByRole("button", { name: /stone theme/i }),
    ).toHaveAttribute("aria-pressed", "true");
  });
});
