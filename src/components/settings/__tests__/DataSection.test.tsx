import "@testing-library/jest-dom";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderApp } from "../../../test/renderApp";
import { seedBoard as seedBoardDb, seedKv, kvGet } from "../../../utils/db";
import { makeCard, makeColumn, resetCardNumber } from "../../../test/builders";
import { STORAGE_KEYS } from "../../../constants/storage";

function seedEmptyBoard() {
  seedBoardDb({
    columns: [makeColumn({ id: "c1", title: "Todo", cards: [] })],
    archive: [],
  });
}

async function openDataSection(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: "Open settings" }));
  await user.click(screen.getByRole("button", { name: "Data" }));
}

// ---------------------------------------------------------------------------
// navigator.storage mocking helpers
// ---------------------------------------------------------------------------

function mockStorage(
  usage: number,
  persisted: boolean,
  persist?: () => Promise<boolean>,
) {
  Object.defineProperty(navigator, "storage", {
    value: {
      estimate: vi.fn().mockResolvedValue({ usage }),
      persisted: vi.fn().mockResolvedValue(persisted),
      ...(persist ? { persist } : {}),
    },
    configurable: true,
    writable: true,
  });
}

function clearStorageMock() {
  Object.defineProperty(navigator, "storage", {
    value: undefined,
    configurable: true,
    writable: true,
  });
}

// ---------------------------------------------------------------------------
// formatBytes — tested via the storage estimate display
// ---------------------------------------------------------------------------

describe("DataSection — formatBytes via storage estimate", () => {
  beforeEach(() => {
    resetCardNumber();
    seedEmptyBoard();
  });

  afterEach(() => {
    clearStorageMock();
  });

  it("displays usage in KB for values between 1 KB and 1 MB", async () => {
    mockStorage(2048, false); // 2.0 KB
    const user = userEvent.setup();
    renderApp();
    await openDataSection(user);
    expect(await screen.findByText(/2\.0 KB/)).toBeInTheDocument();
  });

  it("displays usage in MB for values ≥ 1 MB", async () => {
    mockStorage(2 * 1024 * 1024, false); // 2.0 MB
    const user = userEvent.setup();
    renderApp();
    await openDataSection(user);
    expect(await screen.findByText(/2\.0 MB/)).toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// navigator.storage API — estimate and persisted
// ---------------------------------------------------------------------------

describe("DataSection — storage info panel", () => {
  beforeEach(() => {
    resetCardNumber();
    seedEmptyBoard();
  });

  afterEach(() => {
    clearStorageMock();
  });

  it("shows 'Storage used' row when estimate API is available", async () => {
    mockStorage(512, false);
    const user = userEvent.setup();
    renderApp();
    await openDataSection(user);
    expect(await screen.findByText(/Storage used/i)).toBeInTheDocument();
  });

  it("shows 'Storage: protected' when navigator.storage.persisted() resolves true", async () => {
    mockStorage(512, true);
    const user = userEvent.setup();
    renderApp();
    await openDataSection(user);
    expect(await screen.findByText(/protected/)).toBeInTheDocument();
  });

  it("explains why data may be cleared and offers to request persistence when not granted", async () => {
    mockStorage(512, false, vi.fn().mockResolvedValue(false));
    const user = userEvent.setup();
    renderApp();
    await openDataSection(user);

    expect(
      await screen.findByText(/may clear this data when space runs low/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Keep my data" }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Granted/)).not.toBeInTheDocument();
  });

  it("requests persistence from the browser and flips to protected when granted", async () => {
    const persist = vi.fn().mockResolvedValue(true);
    Object.defineProperty(navigator, "storage", {
      value: {
        estimate: vi.fn().mockResolvedValue({ usage: 512 }),
        persisted: vi.fn().mockResolvedValue(false),
        persist,
      },
      configurable: true,
      writable: true,
    });

    const user = userEvent.setup();
    renderApp();
    await openDataSection(user);

    await user.click(screen.getByRole("button", { name: "Keep my data" }));

    expect(persist).toHaveBeenCalledOnce();
    expect(await screen.findByText(/protected/)).toBeInTheDocument();
  });

  it("explains a declined persistence request", async () => {
    const persist = vi.fn().mockResolvedValue(false);
    Object.defineProperty(navigator, "storage", {
      value: {
        estimate: vi.fn().mockResolvedValue({ usage: 512 }),
        persisted: vi.fn().mockResolvedValue(false),
        persist,
      },
      configurable: true,
      writable: true,
    });

    const user = userEvent.setup();
    renderApp();
    await openDataSection(user);
    await user.click(screen.getByRole("button", { name: "Keep my data" }));

    expect(
      await screen.findByText(/Your browser declined\. Export a backup/i),
    ).toBeInTheDocument();
  });

  it("shows no persistence line when the API is missing but keeps usage", async () => {
    Object.defineProperty(navigator, "storage", {
      value: { estimate: vi.fn().mockResolvedValue({ usage: 512 }) },
      configurable: true,
      writable: true,
    });

    const user = userEvent.setup();
    renderApp();
    await openDataSection(user);

    expect(await screen.findByText(/Storage used:/)).toBeInTheDocument();
    expect(screen.queryByText(/may clear this data/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Keep my data/)).not.toBeInTheDocument();
  });

  it("does not show storage panel when navigator.storage is unavailable", async () => {
    // storage is already undefined (default jsdom)
    const user = userEvent.setup();
    renderApp();
    await openDataSection(user);
    expect(screen.queryByText(/Storage used/i)).not.toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// Import button triggers hidden file input
// ---------------------------------------------------------------------------

describe("DataSection — import button", () => {
  beforeEach(() => {
    resetCardNumber();
    seedEmptyBoard();
    clearStorageMock();
  });

  it("clicking 'Import board data' triggers the hidden file input click", async () => {
    const user = userEvent.setup();
    renderApp();
    await openDataSection(user);

    const fileInput = screen.getByTestId("import-file-input");
    const clickSpy = vi.spyOn(fileInput, "click").mockImplementation(() => {});

    await user.click(
      screen.getByRole("button", { name: /import board data/i }),
    );
    expect(clickSpy).toHaveBeenCalledOnce();
  });
});

// ---------------------------------------------------------------------------
// Clear actions require confirmation
// ---------------------------------------------------------------------------

describe("DataSection — clear confirmations", () => {
  beforeEach(() => {
    resetCardNumber();
    clearStorageMock();
    seedBoardDb({
      columns: [
        makeColumn({
          id: "c1",
          title: "Todo",
          cards: [makeCard({ id: "card-1", title: "Keep me" })],
        }),
      ],
      archive: [],
    });
    seedKv(STORAGE_KEYS.CARD_DENSITY, "large");
  });

  it("confirms before clearing board data and respects Cancel", async () => {
    const user = userEvent.setup();
    renderApp();
    await openDataSection(user);

    await user.click(screen.getByRole("button", { name: "Clear board data" }));
    expect(
      screen.getByRole("dialog", { name: "Clear board data?" }),
    ).toBeInTheDocument();
    // Board still intact before confirming
    expect(screen.getByDisplayValue("Keep me")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(
      screen.queryByRole("dialog", { name: "Clear board data?" }),
    ).not.toBeInTheDocument();
    expect(screen.getByDisplayValue("Keep me")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Clear board data" }));
    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(screen.queryByDisplayValue("Keep me")).not.toBeInTheDocument();
  });

  it("confirms before clearing settings and respects Cancel", async () => {
    const user = userEvent.setup();
    renderApp();
    await openDataSection(user);

    await user.click(screen.getByRole("button", { name: "Clear settings" }));
    expect(
      screen.getByRole("dialog", { name: "Clear settings?" }),
    ).toBeInTheDocument();
    expect(kvGet(STORAGE_KEYS.CARD_DENSITY, "")).toBe("large");

    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(kvGet(STORAGE_KEYS.CARD_DENSITY, "")).toBe("large");

    await user.click(screen.getByRole("button", { name: "Clear settings" }));
    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(kvGet(STORAGE_KEYS.CARD_DENSITY, "")).toBe("small");
    expect(screen.getByDisplayValue("Keep me")).toBeInTheDocument();
  });

  it("confirms before clearing all data and respects Cancel", async () => {
    const user = userEvent.setup();
    renderApp();
    await openDataSection(user);

    await user.click(screen.getByRole("button", { name: "Clear all data" }));
    expect(
      screen.getByRole("dialog", { name: "Clear all data?" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Settings can't be restored\./),
    ).toBeInTheDocument();
    expect(screen.getByDisplayValue("Keep me")).toBeInTheDocument();
    expect(kvGet(STORAGE_KEYS.CARD_DENSITY, "")).toBe("large");

    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByDisplayValue("Keep me")).toBeInTheDocument();
    expect(kvGet(STORAGE_KEYS.CARD_DENSITY, "")).toBe("large");

    await user.click(screen.getByRole("button", { name: "Clear all data" }));
    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(screen.queryByDisplayValue("Keep me")).not.toBeInTheDocument();
    expect(kvGet(STORAGE_KEYS.CARD_DENSITY, "")).toBe("small");
  });
});
