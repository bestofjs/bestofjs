import { z } from "zod";

const monthSchema = z.object({
  month: z.number(),
  snapshots: z.array(
    z.object({
      day: z.number(),
      stars: z.number(),
    }),
  ),
});

const snapshotSchema = z.object({
  year: z.number(),
  months: z.array(monthSchema),
});

export type MonthSnapshots = z.infer<typeof monthSchema>;
export type OneYearSnapshots = z.infer<typeof snapshotSchema>;

export const snapshotsSchema = z.array(snapshotSchema);
