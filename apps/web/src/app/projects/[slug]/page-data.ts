import { cacheLife, cacheTag } from "next/cache";

import { getProjectTrends } from "@repo/core/services/projects";
import { getRepoSnapshotTrends } from "@repo/core/services/snapshots";

import { projectService } from "@/app/db";

export type ProjectPageData = NonNullable<
  Awaited<ReturnType<typeof getProjectDetailsData>>
>;

export async function getProjectDetailsData(slug: string) {
  "use cache";
  cacheLife("daily");
  cacheTag("project-details", slug);
  const project = await projectService.getProjectBySlug(slug);
  if (!project) return null;

  // Limit historical lookups to projects that are still tracked.
  const snapshotTrends =
    project.status === "deprecated"
      ? getProjectTrends(project.repo.snapshots)
      : (await getRepoSnapshotTrends(projectService.db, project.repo)).trends;
  return { ...project, snapshotTrends };
}
