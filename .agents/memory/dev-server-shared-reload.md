---
name: dev server doesn't hot-reload shared/ changes
description: Why server-side Zod/schema validation appears stale after editing shared/schema.ts
---

# tsx dev server does not reload shared/ edits reliably

After editing `shared/schema.ts` (e.g. tightening a Zod insert schema or adding
columns), the Express/`tsx` dev workflow may keep serving the OLD validation —
new required fields won't reject, and newly persisted columns are missing from
API responses.

**Symptom:** an API request that should now 400 still returns 201, or the JSON
response omits freshly added columns.

**Fix:** `restart_workflow "Start application"` after any `shared/` edit that the
server imports. Editing client files alone is fine (Vite HMR), but shared schema
changes consumed by the server need a full restart to take effect. Re-run the
curl validation checks after restarting, not before.
