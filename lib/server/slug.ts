import { DbRow, getPool } from "./db/pool";

type SluggedTable = "projects" | "services" | "courses" | "blog_posts";

/** The wanted slug, numbered if another row already answers to it. */
export async function uniqueSlug(
  table: SluggedTable,
  wanted: string,
  ownId = 0
): Promise<string> {
  const base = wanted.slice(0, 150);
  for (let n = 1; ; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    const rows = await getPool().query<DbRow[]>(
      `SELECT id FROM ${table} WHERE slug = ? AND id <> ? LIMIT 1`,
      [slug, ownId]
    );
    if (!rows.length) return slug;
  }
}
