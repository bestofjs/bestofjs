import { z } from "zod";

import type { MonthSnapshots } from "../src/services/snapshots/schema";

const monthsSchema = z.array(
  z.object({
    month: z.number(),
    snapshots: z.array(
      z.object({ day: z.number(), stars: z.number().nullable() }),
    ),
  }),
);

export function cleanSnapshotMonths(
  year: number,
  input: unknown,
): MonthSnapshots[] {
  const daysByMonth = new Map<number, Map<number, number[]>>();
  let hasConflict = false;

  for (const { month, snapshots } of monthsSchema.parse(input)) {
    const days = daysByMonth.get(month) ?? new Map<number, number[]>();
    daysByMonth.set(month, days);

    for (const { day, stars } of snapshots) {
      if (stars === null) continue;
      const candidates = days.get(day);
      if (!candidates) days.set(day, [stars]);
      else if (!candidates.includes(stars)) {
        candidates.push(stars);
        hasConflict = true;
      }
    }
  }

  // A conflicting day is compared with the nearest unambiguous days,
  // including neighbors in the previous or next month.
  const neighbors = hasConflict
    ? Array.from(daysByMonth)
        .flatMap(([month, days]) =>
          Array.from(days)
            .filter(([, candidates]) => candidates.length === 1)
            .map(([day, [stars]]) => ({
              date: Date.UTC(year, month - 1, day),
              stars,
            })),
        )
        .sort((a, b) => a.date - b.date)
    : [];

  return Array.from(daysByMonth, ([month, days]) => ({
    month,
    snapshots: Array.from(days, ([day, candidates]) => ({
      day,
      stars:
        candidates.length === 1
          ? candidates[0]
          : chooseStars(candidates, Date.UTC(year, month - 1, day), neighbors),
    })).sort((a, b) => a.day - b.day),
  })).sort((a, b) => a.month - b.month);
}

function chooseStars(
  candidates: number[],
  date: number,
  neighbors: { date: number; stars: number }[],
) {
  const before = neighbors.findLast((neighbor) => neighbor.date < date);
  const after = neighbors.find((neighbor) => neighbor.date > date);
  const expected =
    before && after
      ? before.stars +
        ((after.stars - before.stars) * (date - before.date)) /
          (after.date - before.date)
      : (before?.stars ?? after?.stars ?? candidates[0]);

  // Keep the first exported value if two readings are equally close.
  return candidates.reduce((closest, stars) =>
    Math.abs(stars - expected) < Math.abs(closest - expected) ? stars : closest,
  );
}
