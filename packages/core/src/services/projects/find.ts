import {
  and,
  desc,
  eq,
  ilike,
  inArray,
  isNotNull,
  notInArray,
  or,
  sql,
} from "drizzle-orm";
import { isBoolean } from "es-toolkit";

import type { PROJECT_STATUSES } from "../../constants";
import type { DB } from "../../index";
import * as schema from "../../schema";
import type { ProjectsSortableColumnName } from "../../shared-schemas";
import { getSortQuery, getTotalNumberOfProjects } from "./queries-utils";

const { projects, tags, packages, projectsToTags, repos, tagClosure } = schema;

export interface FindProjectsOptions {
  archived?: boolean | null;
  page?: number;
  limit?: number;
  owner?: string;
  name?: string;
  full_name?: string;
  sort?: { id: ProjectsSortableColumnName; desc: boolean }[];
  status?: string[];
  tagCodes?: string[];
}
interface Props extends FindProjectsOptions {
  db: DB;
}

export async function findProjects({
  db,
  archived,
  limit = 100,
  page = 1,
  full_name,
  owner,
  name,
  sort,
  status,
  tagCodes,
}: Props) {
  const orderBy = getFinalSortQuery({ sort, name });
  const offset = (page - 1) * limit;
  const query = db
    .select({
      slug: projects.slug,
      name: projects.name,
      description: projects.description,
      createdAt: projects.createdAt,
      stars: repos.stars,
      lastCommit: repos.last_commit,
      commitCount: repos.commit_count,
      repo: {
        name: repos.name,
        full_name: sql<string>`${repos.owner} || '/' || ${repos.name}`,
        owner_id: repos.owner_id,
        archived: repos.archived,
      },
      logo: projects.logo,
      tags: sql<
        string[]
      >`COALESCE(json_agg(distinct ${tags.code}) FILTER (WHERE ${tags.code} IS NOT NULL), '[]')`, // avoid [null], return empty arrays instead
      comments: projects.comments,
      packages: sql<string[]>`json_agg(distinct ${packages.name})`,
      status: projects.status,
    })
    .from(projects)
    .leftJoin(projectsToTags, eq(projectsToTags.projectId, projects.id))
    .leftJoin(repos, eq(projects.repoId, repos.id))
    .leftJoin(tagClosure, eq(projectsToTags.tagId, tagClosure.descendantId))
    .leftJoin(tags, eq(tagClosure.ancestorId, tags.id))
    .leftJoin(schema.packages, eq(schema.packages.projectId, projects.id))
    .orderBy(...orderBy)
    .offset(offset)
    .groupBy(() => [
      projects.comments,
      projects.createdAt,
      projects.slug,
      projects.name,
      projects.description,
      projects.logo,
      projects.createdAt,
      repos.archived,
      repos.name,
      repos.owner,
      repos.stars,
      repos.owner_id,
      repos.last_commit,
      repos.commit_count,
      projectsToTags.projectId,
      packages.projectId,
      projects.status,
    ]);

  if (limit) {
    query.limit(limit);
  }

  function getWhereClause() {
    return and(
      isBoolean(archived) ? eq(repos.archived, archived) : undefined,
      name ? getWhereClauseSearchByText(name) : undefined,
      tagCodes && tagCodes.length > 0
        ? getWhereClauseSearchByTag(db, tagCodes)
        : undefined,
      owner ? eq(repos.owner, owner) : undefined,
      full_name ? getWhereClauseSearchByFullName(full_name) : undefined,
      status && status.length > 0
        ? inArray(
            projects.status,
            status as (typeof PROJECT_STATUSES)[number][],
          )
        : undefined,
    );
  }

  const where = getWhereClause();
  if (where) {
    query.where(where);
  }

  const total = await getTotalNumberOfProjects(where);
  const foundProjects = await query;

  return { projects: foundProjects, total };
}

/** Select project IDs that have ALL the requested tags */
export function getWhereClauseSearchByTag(db: DB, tagCodes: string[]) {
  return inArray(
    projects.id,
    db
      .select({ id: projectsToTags.projectId })
      .from(projectsToTags)
      .innerJoin(tagClosure, eq(projectsToTags.tagId, tagClosure.descendantId))
      .innerJoin(tags, eq(tagClosure.ancestorId, tags.id))
      .where(inArray(tags.code, tagCodes))
      .groupBy(projectsToTags.projectId)
      .having(sql`count(distinct ${tags.code}) = ${new Set(tagCodes).size}`),
  );
}

/**
 * Select project IDs carrying NONE of the given tags — the mirror image of
 * `getWhereClauseSearchByTag()`'s "has ALL of them". Used by the editorial
 * ranking exclusion (`TAGS_EXCLUDED_FROM_RANKINGS`).
 *
 * `notInArray` is safe here: `projects_to_tags.project_id` is NOT NULL, so the
 * sub-query can never yield a NULL that would make the whole predicate NULL and
 * empty the result set.
 */
export function getWhereClauseExcludeTags(db: DB, tagCodes: string[]) {
  return notInArray(projects.id, selectProjectIdsHavingAnyTag(db, tagCodes));
}

/**
 * The sub-query behind `getWhereClauseExcludeTags()`, exported on its own so
 * queries that filter `projects_to_tags` rather than `projects` — the tag
 * counts in `services/tags` — exclude by exactly the same definition of
 * "carries one of these tags" instead of restating it.
 */
export function selectProjectIdsHavingAnyTag(db: DB, tagCodes: string[]) {
  return db
    .select({ id: projectsToTags.projectId })
    .from(projectsToTags)
    .innerJoin(tagClosure, eq(projectsToTags.tagId, tagClosure.descendantId))
    .innerJoin(tags, eq(tagClosure.ancestorId, tags.id))
    .where(inArray(tags.code, tagCodes))
    .groupBy(projectsToTags.projectId);
}

/**
 * Select project IDs owning ANY of the given npm package names.
 *
 * Matches the `packages` table rather than `project_trends.package_name`: the
 * latter holds only a project's *primary* package, so a lookup keyed on it
 * misses projects that publish the requested name as a secondary package.
 *
 * `packages.project_id` is nullable (a package row can exist before it is
 * attached to a project), so the sub-query filters nulls out explicitly.
 */
export function getWhereClauseSearchByPackageName(
  db: DB,
  packageNames: string[],
) {
  return inArray(
    projects.id,
    db
      .select({ id: packages.projectId })
      .from(packages)
      .where(
        and(
          inArray(packages.name, packageNames),
          isNotNull(packages.projectId),
        ),
      ),
  );
}

/**
 * Maps npm package names to the slug of the project that owns them, for the
 * project detail page's dependency list: it has to tell "this dependency is on
 * Best of JS" from "it is not", and a project may own the name as a *secondary*
 * package, which `project_trends.package_name` does not record.
 *
 * Returns one row per matched package name, not per project — a project owning
 * two of the requested names appears twice, once under each name.
 */
export async function findProjectSlugsByPackageNames({
  db,
  packageNames,
}: {
  db: DB;
  packageNames: string[];
}) {
  if (packageNames.length === 0) return [];
  return await db
    .select({
      packageName: packages.name,
      slug: projects.slug,
    })
    .from(packages)
    .innerJoin(projects, eq(projects.id, packages.projectId))
    .where(
      and(inArray(packages.name, packageNames), isNotNull(packages.projectId)),
    );
}

export function getWhereClauseSearchByText(text: string) {
  return or(
    ilike(projects.name, `%${text}%`),
    ilike(projects.description, `%${text}%`),
    ilike(repos.name, `%${text}%`),
    ilike(repos.owner, `%${text}%`),
  );
}

function getWhereClauseSearchByFullName(full_name: string) {
  const [owner, name] = full_name.split("/");
  return and(eq(repos.owner, owner), eq(repos.name, name));
}

/**
 * GitHub star count for one repo, by `owner/name`. Exists for the home page's
 * "Star on GitHub" button, which needs a single integer for a single repo —
 * `findProjects()` would join tags, packages and bundles to get it.
 */
export async function getRepoStarsByFullName(db: DB, full_name: string) {
  const rows = await db
    .select({ stars: repos.stars })
    .from(repos)
    .where(getWhereClauseSearchByFullName(full_name))
    .limit(1);
  return rows[0]?.stars ?? null;
}

function getFinalSortQuery({
  sort,
  name,
}: Pick<FindProjectsOptions, "sort" | "name">) {
  if (!name) {
    const defaultSort = [{ id: "createdAt", desc: true }];
    return getSortQuery(projects, sort ?? defaultSort);
  }
  if (sort?.length) {
    return [...getSortByMatchName(name), ...getSortQuery(projects, sort)];
  }
  return [...getSortByMatchName(name), desc(repos.stars)];
}

/** Make the projects the most relevant appear first */
function getSortByMatchName(name: string) {
  const relevanceScore = sql`
    (CASE
      WHEN ${projects.name} ILIKE ${name} THEN 4
      WHEN ${projects.name} ILIKE ${name + "%"} THEN 3
      WHEN ${projects.name} ILIKE ${"%" + name + "%"} THEN 2
      WHEN ${projects.description} ILIKE ${"%" + name + "%"} THEN 1
      ELSE 0
    END)
  `;
  return [desc(relevanceScore)];
}
