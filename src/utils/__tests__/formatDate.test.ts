import { describe, it, expect } from "vitest";
import { formatDate, formatDateTime, toLocalDateString } from "../formatDate";

describe("toLocalDateString", () => {
  it("formats a local date from its components, not UTC", () => {
    // 2026-12-19 23:30 local — the UTC date would still be the 19th, but this
    // is exactly the case where a UTC slice breaks in negative offsets
    expect(toLocalDateString(new Date(2026, 11, 19, 23, 30))).toBe(
      "2026-12-19",
    );
  });

  it("zero-pads single-digit months and days", () => {
    expect(toLocalDateString(new Date(2026, 0, 5))).toBe("2026-01-05");
    expect(toLocalDateString(new Date(2026, 11, 9))).toBe("2026-12-09");
  });

  it("rolls over to the next day when the UTC date differs", () => {
    // 2027-01-01 00:30 local is 2026-12-31T...Z in positive offsets; building
    // from local components keeps the intended calendar day
    expect(toLocalDateString(new Date(2027, 0, 1, 0, 30))).toBe("2027-01-01");
  });
});

describe("formatDate", () => {
  it("returns a date string without time", () => {
    // 2024-06-15T12:30:00Z
    const ts = Date.UTC(2024, 5, 15, 12, 30, 0);
    const result = formatDate(ts);
    // Matches locale-independent pattern: "Jun 15, 2024" or "15 Jun 2024" etc.
    expect(result).toMatch(/Jun.*15.*2024|15.*Jun.*2024/);
    // Should NOT contain a colon (time separator)
    expect(result).not.toMatch(/\d{1,2}:\d{2}/);
  });
});

describe("formatDateTime", () => {
  it("returns a date string with time", () => {
    // 2024-06-15T12:30:00Z
    const ts = Date.UTC(2024, 5, 15, 12, 30, 0);
    const result = formatDateTime(ts);
    // Matches locale-independent pattern with date components
    expect(result).toMatch(/Jun.*15.*2024|15.*Jun.*2024/);
    // Should contain a colon (time separator)
    expect(result).toMatch(/\d{1,2}:\d{2}/);
  });
});
