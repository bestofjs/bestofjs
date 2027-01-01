import { getRecentSnapshotStartYear, normalizeDate, toDate } from "./utils";
import { describe, expect, test } from "bun:test";

describe("Testing date utils", () => {
  test("It should normalize date", () => {
    const date = new Date("2024-12-14T00:00:00.000Z");
    const result = normalizeDate(date);
    expect(result).toEqual({ year: 2024, month: 12, day: 14 });
  });
  test("It should normalize date, shifting to the next day to take into account Japan Time Zone", () => {
    const date = new Date("2024-12-14T23:00:00.000Z");
    const result = normalizeDate(date);
    expect(result).toEqual({ year: 2024, month: 12, day: 15 });
  });

  test("It should transform snapshot to Date objects", () => {
    const date = { year: 2024, month: 12, day: 14 };
    const result = toDate(date);
    expect(result).toEqual(new Date("2024-12-13T15:00:00.000Z"));
  });
});

describe("getRecentSnapshotStartYear", () => {
  test.each([
    ["2026-12-31T15:00:00Z", 2025], // January 1 in Tokyo
    ["2027-02-04T14:59:59Z", 2025],
    ["2027-02-04T15:00:00Z", 2026], // February 5 in Tokyo
    ["2027-07-01T00:00:00Z", 2026],
    ["2024-12-31T15:00:00Z", 2023], // January 1 after a leap year
    ["2025-02-03T14:59:59Z", 2023],
    ["2025-02-03T15:00:00Z", 2024], // February 4 after a leap year
  ])("returns the first snapshot year for %s", (date, year) => {
    expect(getRecentSnapshotStartYear(new Date(date))).toBe(year);
  });
});
