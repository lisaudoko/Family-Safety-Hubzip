import { db, childrenTable } from '@workspace/db';
import { eq } from 'drizzle-orm';
import type { AuthRequest } from './auth-middleware.js';

export const AGE_BANDS = ['6-9', '10-13', '14-17'] as const;
export type AgeBand = (typeof AGE_BANDS)[number];

/** Who is asking for learning content, and so which rows they may see. */
export type ContentScope =
  | { kind: 'parent' }
  | { kind: 'child'; ageBand: AgeBand };

/**
 * Resolves the caller's content scope. A child profile shares its id with its
 * `children` row, which holds the age band. Parents (and support sessions,
 * whose effective role is parent) get the parent catalogue.
 */
export async function resolveContentScope(req: AuthRequest): Promise<ContentScope> {
  if (req.role !== 'child' || !req.userId) return { kind: 'parent' };
  const [row] = await db
    .select({ ageBand: childrenTable.age_band })
    .from(childrenTable)
    .where(eq(childrenTable.id, req.userId))
    .limit(1);
  const band = (AGE_BANDS as readonly string[]).includes(row?.ageBand ?? '')
    ? (row!.ageBand as AgeBand)
    : '10-13';
  return { kind: 'child', ageBand: band };
}

/**
 * Whether a row tagged with `audience` / `ageBand` is visible in `scope`.
 * Children see only child-written content for their own age band (rows with a
 * null age band are for every band). Parents see parent and shared content.
 */
export function visibleInScope(
  scope: ContentScope,
  row: { audience: string; age_band?: string | null },
): boolean {
  if (scope.kind === 'parent') return row.audience === 'parent' || row.audience === 'both';
  if (row.audience !== 'child') return false;
  return !row.age_band || row.age_band === scope.ageBand;
}
