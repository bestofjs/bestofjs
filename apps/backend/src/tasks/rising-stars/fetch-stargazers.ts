import NodeFetchCache, { FileSystemCache } from "node-fetch-cache";
import { Octokit } from "octokit";

import {
  normalizeDate,
  type Snapshot,
  toDate,
  type YearMonthDay,
} from "@repo/core/services/snapshots";

import { EventCounter } from "./utils";

const fetch = NodeFetchCache.create({
  shouldCacheResponse: (response) => response.ok,
  cache: new FileSystemCache({
    cacheDirectory: "./.cache",
    ttl: 12 * 60 * 60 * 1000, // 12 hours
  }),
});

const accessToken = process.env.GITHUB_ACCESS_TOKEN;
const octokit = new Octokit({ auth: accessToken, request: { fetch } });

type Event = YearMonthDay & { value: number };

type StargazerHistoryWeek = {
  week: number;
  total: number;
  days: number[];
};

const SECONDS_PER_DAY = 86400;

export async function fetchAllStargazers(
  owner: string,
  repo: string,
): Promise<Event[]> {
  console.log("> Fetch star history", owner, repo);
  const counter = new EventCounter<YearMonthDay>();

  const iterator = octokit.paginate.iterator<StargazerHistoryWeek>(
    "GET /repos/{owner}/{repo}/stargazers/history",
    {
      owner,
      repo,
      per_page: 30,
      headers: {
        Accept: "application/vnd.github+json",
      },
    },
  );

  let page = 1;
  for await (const result of iterator) {
    console.log("Processing page", page);
    const weeks = result.data;
    page++;
    for (const entry of weeks) {
      entry.days.forEach((count, dayIndex) => {
        if (count > 0) {
          // Label each UTC day's total with the next day. The daily cron runs at
          // 21:00 UTC, so its "Dec 1" snapshot is the count at the end of Nov 30 UTC.
          const date = normalizeDate(
            new Date((entry.week + (dayIndex + 1) * SECONDS_PER_DAY) * 1000),
          );
          counter.add(date, count);
        }
      });
    }
  }

  return counter.toJSON().sort(compareDates);
}

export function getFirstSnapshotsOfTheMonth(events: Event[], year: number) {
  if (!events.length) throw new Error("No events found");

  const allSnapshots = eventsToSnapshots(events);
  const now = new Date();
  const months = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter(
    (month) => toDate({ year, month, day: 1 }) <= now, // no snapshots in the future
  );
  const firstSnapshotsOfTheMonth = months.map((month) => {
    const snapshot = findClosestSnapshotBeforeDate(allSnapshots, {
      year,
      month,
      day: 1,
    });

    const stars = snapshot?.stars || 0;
    return { year, month, day: 1, stars };
  });
  return firstSnapshotsOfTheMonth;
}

function findClosestSnapshotBeforeDate(
  snapshots: Snapshot[],
  date: YearMonthDay,
): Snapshot | undefined {
  return snapshots.findLast((snapshot) => compareDates(snapshot, date) <= 0);
}

function eventsToSnapshots(events: Event[]): Snapshot[] {
  return events.reduce((acc, item) => {
    const { year, month, day, value } = item;
    const previousTotal = acc[acc.length - 1]?.stars || 0;
    const stars = previousTotal + value;
    // biome-ignore lint/performance/noAccumulatingSpread: TODO mutate the array instead?
    return [...acc, { year, month, day, stars }];
  }, [] as Snapshot[]);
}

// 1 => after the reference date
// -1 => before
// 0 => same
function compareDates(date: YearMonthDay, refDate: YearMonthDay) {
  if (date.year > refDate.year) return 1;
  if (date.year < refDate.year) return -1;

  if (date.month > refDate.month) return 1;
  if (date.month < refDate.month) return -1;

  if (date.day > refDate.day) return 1;
  if (date.day < refDate.day) return -1;

  return 0;
}
