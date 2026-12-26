import path from "node:path";
import consola from "consola";
import prettyMs from "pretty-ms";

import { getBackupFolderFullPath, getNextBackupFilename } from "./backup-utils";

main();

/** Backup the database in `db-backup` folder at the root of the monorepo */
async function main() {
  // Direct connection required: `pg_dump` empties `search_path`, and Neon's pooler
  // would pass that connection on to other clients, breaking their queries.
  const url = process.env.POSTGRES_URL_UNPOOLED;
  if (!url)
    throw new Error("Missing POSTGRES_URL_UNPOOLED environment variable");
  const nextBackupFilename = getNextBackupFilename();
  console.log(nextBackupFilename);

  const filepath = path.join(getBackupFolderFullPath(), nextBackupFilename);
  await launchBackupCommand(url, filepath);
}

async function launchBackupCommand(dbURL: string, filepath: string) {
  consola.box("Backup...", filepath);
  const start = Date.now();
  try {
    // --no-owner --no-privileges strip OWNER / GRANT / REVOKE / ALTER DEFAULT
    // PRIVILEGES clauses so the dump is portable: it can be restored into any
    // Postgres (e.g. local Docker) without the source host's platform roles
    // (Neon's `neon_superuser`, `cloud_admin`, …) needing to exist. The
    // connecting user at restore time owns everything.
    const proc = Bun.spawn(
      ["pg_dump", "--no-owner", "--no-privileges", dbURL],
      { stdout: Bun.file(filepath) },
    );
    proc.stdout;
    await proc.exited;
    consola.success("Backup done", prettyMs(Date.now() - start));
  } catch (error) {
    consola.error("Backup failed", error);
  }
}
