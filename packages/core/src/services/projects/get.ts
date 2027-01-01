import { eq } from "drizzle-orm";
import type { PgColumn } from "drizzle-orm/pg-core";
import invariant from "tiny-invariant";

import type { DB } from "../../index";
import * as schema from "../../schema";
import { snapshotRelation } from "../snapshots/query";
import { snapshotsSchema } from "../snapshots/schema";
import type { SnapshotMode } from "../snapshots/types";
import { findEffectiveTagsByProjectIds } from "../tags/effective";
import { starsExpression } from "./find-with-trends";

export {
  type MonthSnapshots,
  type OneYearSnapshots,
  snapshotsSchema,
} from "../snapshots/schema";

export type ProjectData = typeof schema.projects.$inferSelect;

export type ProjectCardData = NonNullable<
  Awaited<ReturnType<typeof getProjectCardData>>
>;

/**
 * The handful of fields a project's OG image renders: logo, name, description,
 * star total and weekly delta. `getProjectBySlug()` also loads recent
 * snapshots, tags and packages for the project page.
 *
 * `repo_trends` is LEFT-joined so a deprecated project (no trends row) still
 * gets an image, with `starsExpression` falling back to `repos.stars`.
 */
export async function getProjectCardData({
  db,
  slug,
}: {
  db: DB;
  slug: string;
}) {
  const [row] = await db
    .select({
      name: schema.projects.name,
      description: schema.projects.description,
      logo: schema.projects.logo,
      owner_id: schema.repos.owner_id,
      stars: starsExpression,
      weeklyStars: schema.repoTrends.weekly,
    })
    .from(schema.projects)
    .innerJoin(schema.repos, eq(schema.projects.repoId, schema.repos.id))
    .leftJoin(schema.repoTrends, eq(schema.repoTrends.repoId, schema.repos.id))
    .where(eq(schema.projects.slug, slug))
    .limit(1);

  return row ?? null;
}

export class ProjectService {
  db: DB;
  constructor(db: DB) {
    this.db = db;
  }

  async getProjectBySlug(slug: string, snapshots?: SnapshotMode) {
    const project = await this.getDirectProjectByKey(
      schema.projects.slug,
      slug,
      snapshots,
    );
    return await this.withEffectiveTags(project);
  }

  async getProjectWithDirectTagsBySlug(slug: string, snapshots?: SnapshotMode) {
    return await this.getDirectProjectByKey(
      schema.projects.slug,
      slug,
      snapshots,
    );
  }

  async getProjectWithDirectTagsById(id: string, snapshots?: SnapshotMode) {
    return await this.getDirectProjectByKey(schema.projects.id, id, snapshots);
  }

  async getProjectById(id: string, snapshots?: SnapshotMode) {
    const directProject = await this.getDirectProjectByKey(
      schema.projects.id,
      id,
      snapshots,
    );
    const project = await this.withEffectiveTags(directProject);
    if (!project) throw new Error(`Project not found by id: ${id}`);
    return project;
  }

  private async getDirectProjectByKey(
    key: PgColumn,
    value: string,
    snapshotMode?: SnapshotMode,
  ) {
    const project = await this.db.query.projects.findFirst({
      where: eq(key, value),
      with: {
        repo: {
          with: {
            trends: {
              columns: {
                stars: true,
                daily: true,
                weekly: true,
                monthly: true,
                yearly: true,
              },
            },
            snapshots: snapshotRelation(snapshotMode),
          },
        },
        projectsToTags: {
          with: {
            tag: {},
          },
        },
        packages: {
          with: { bundles: true },
        },
      },
    });
    if (!project) return null;
    invariant(project?.repo);
    const snapshots = snapshotsSchema.parse(project.repo.snapshots ?? []);
    const repo = {
      ...project.repo,
      full_name: project.repo.owner + "/" + project.repo.name,
      snapshots,
    };

    const tags = project.projectsToTags.map((ptt) => ptt.tag);

    return { ...project, repo, tags };
  }

  private async withEffectiveTags(
    project: Awaited<ReturnType<ProjectService["getDirectProjectByKey"]>>,
  ) {
    if (!project) return null;
    const tags =
      (await findEffectiveTagsByProjectIds(this.db, [project.id])).get(
        project.id,
      ) ?? [];
    return { ...project, tags };
  }
}

export type ProjectDetails = NonNullable<
  Awaited<ReturnType<ProjectService["getProjectBySlug"]>>
>;

export type DirectProjectDetails = NonNullable<
  Awaited<ReturnType<ProjectService["getProjectWithDirectTagsBySlug"]>>
>;
