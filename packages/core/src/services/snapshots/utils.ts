import { DateTime } from "luxon";

import type { YearMonthDay } from "./types";

export function normalizeDate(date: Date): YearMonthDay {
  const dt = DateTime.fromJSDate(date).setZone("Asia/Tokyo");
  const year = dt.year;
  const month = dt.month;
  const day = dt.day;
  return { year, month, day };
}

export function getRecentSnapshotStartYear(date = new Date()): number {
  // Leave room for missing days before the 365-day trend baseline.
  const cutoff = new Date(date.getTime() - 400 * 24 * 60 * 60 * 1000);
  return normalizeDate(cutoff).year;
}

export function toDate({ year, month, day }: YearMonthDay): Date {
  return DateTime.fromObject(
    { year, month, day },
    { zone: "Asia/Tokyo" },
  ).toJSDate();
}
