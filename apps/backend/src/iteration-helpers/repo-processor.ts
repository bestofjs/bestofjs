import { type DB, schema } from "@repo/core";
import { and, asc, desc, eq, type SQL } from "@repo/core/drizzle";
import { snapshotsSchema } from "@repo/core/services/projects";
import {
  type SnapshotMode,
  snapshotRelation,
} from "@repo/core/services/snapshots";
import { findEffectiveTagsByProjectIds } from "@repo/core/services/tags";

import { ItemProcessor } from "./abstract-item-processor";

export type Repo = Awaited<ReturnType<typeof findRepoById>>;

export class RepoProcessor extends ItemProcessor<Repo> {
  type = "repo";

  toString(item: Repo) {
    return item.full_name;
  }

  async getAllItemsIds(where?: SQL) {
    const { db, logger } = this.context;
    const { limit, skip, fullName, slug } = this.loopOptions;
    const { repos, projects } = schema;

    const query = db
      .select({ id: repos.id })
      .from(repos)
      .orderBy(desc(repos.added_at))
      .offset(skip)
      .leftJoin(projects, eq(projects.repoId, repos.id))
      .groupBy(repos.id);

    if (limit) {
      query.limit(limit);
    }

    const whereClauses = [];

    if (fullName) {
      const [owner, name] = fullName.split("/");
      whereClauses.push(and(eq(repos.owner, owner), eq(repos.name, name)));
    }

    if (slug) {
      whereClauses.push(eq(projects.slug, slug));
    }

    if (where) {
      whereClauses.push(where);
    }

    if (whereClauses.length > 0) {
      query.where(and(...whereClauses));
    }

    const foundRepos = await query;
    if (!foundRepos.length) logger.error("No repos found");

    const ids = foundRepos.map((repo) => repo.id);
    return ids;
  }

  async getItemById(id: string, snapshots?: SnapshotMode) {
    return await findRepoById(this.context.db, id, snapshots);
  }
}

async function findRepoById(db: DB, id: string, snapshotMode?: SnapshotMode) {
  const repo = await db.query.repos.findFirst({
    where: eq(schema.repos.id, id),
    with: {
      projects: {
        orderBy: asc(schema.projects.priority),
      },
      snapshots: snapshotRelation(snapshotMode),
    },
  });

  if (!repo) throw new Error(`Repo not found by id: ${id}`);

  const effectiveTags = await findEffectiveTagsByProjectIds(
    db,
    repo.projects.map((project) => project.id),
  );

  const projects = repo.projects.map((project) => {
    const tags = effectiveTags.get(project.id) ?? [];
    return { ...project, tags };
  });

  const snapshots = snapshotsSchema.parse(repo.snapshots ?? []);
  const full_name = repo.owner + "/" + repo.name;

  return { ...repo, full_name, snapshots, projects };
}
