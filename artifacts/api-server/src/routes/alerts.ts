import { Router, type IRouter } from 'express';
import { desc, eq } from 'drizzle-orm';
import { db, parentAlertsTable, profilesTable } from '@workspace/db';
import { requireAuth, requireParent, type AuthRequest } from '../lib/auth-middleware.js';

// The parent's in-app alert inbox (docs: AI_CONTEXT/CHANGELOG 2026-12-02).
// Gated per route (not router.use) so other routers' child requests are
// unaffected, and mounted before dashboardRouter.
const router: IRouter = Router();

const LIMIT = 50;

// GET /api/alerts -> newest first, plus how many are unread for this parent.
router.get('/alerts', requireAuth as any, requireParent as any, async (req: AuthRequest, res, next) => {
  try {
    const familyId = req.familyId!;
    const [me] = await db
      .select({ readAt: profilesTable.alerts_read_at })
      .from(profilesTable)
      .where(eq(profilesTable.id, req.userId!))
      .limit(1);

    const rows = await db
      .select()
      .from(parentAlertsTable)
      .where(eq(parentAlertsTable.family_id, familyId))
      .orderBy(desc(parentAlertsTable.created_at))
      .limit(LIMIT);

    const readAt = me?.readAt ?? null;
    const unreadCount = rows.filter((r) => !readAt || r.created_at > readAt).length;

    res.json({
      unreadCount,
      alerts: rows.map((r) => ({
        id: r.id,
        title: r.title,
        body: r.body,
        url: r.url,
        createdAt: r.created_at.toISOString(),
        unread: !readAt || r.created_at > readAt,
      })),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/alerts/read -> marks everything up to now as read for this parent.
router.post('/alerts/read', requireAuth as any, requireParent as any, async (req: AuthRequest, res, next) => {
  try {
    if (req.isSupportSession) {
      // A support session acts as a parent but belongs to an admin profile.
      res.json({ ok: true });
      return;
    }
    await db.update(profilesTable).set({ alerts_read_at: new Date() }).where(eq(profilesTable.id, req.userId!));
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
