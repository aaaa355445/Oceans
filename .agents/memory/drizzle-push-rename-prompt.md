---
name: drizzle-kit push rename prompt
description: How to create a new table when drizzle-kit push gets stuck on its interactive "create or rename" prompt
---

# drizzle-kit push interactive rename prompt

When adding a brand-new table, `npm run db:push` (drizzle-kit push) may prompt
`Is <table> created or renamed from another table?` with an arrow-key selector.

**The blocker:** this prompt cannot be answered non-interactively in this environment.
- Piping a newline (`printf '\n' | npm run db:push`) does NOT select the default.
- `npm run db:push -- --force` does NOT bypass it either — `--force` only auto-accepts
  data-loss confirmations, not the rename-detection selector.

**Why it appears:** drizzle compares the new table name against existing tables
(e.g. it offered "rename `session` → `orders`") and asks to disambiguate.

**How to apply:** when you hit it for a new table, skip db:push and create the table
directly with `CREATE TABLE IF NOT EXISTS ...` via the executeSql callback, mirroring
the Drizzle schema column-for-column (snake_case columns, `gen_random_uuid()` PK
default, `now()` timestamp default). Then verify with an information_schema.columns query.
