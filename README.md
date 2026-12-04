# Basket — shopping lists

Next.js (App Router) app for daily shopping lists with drag-and-drop ordering, check-offs, "done" lists, and an analytics dashboard.

- **Auth:** Neon Auth (`@neondatabase/auth`) — email/password and "Continue with Google". Sessions are verified server-side in `proxy.ts`, server components, server actions, and route handlers.
- **Data:** Neon Postgres via `@neondatabase/serverless`. App-owned tables (`shopping_lists`, `list_items`, `app_schema_migrations`) are defined in `lib/db/migrations.mjs`; they're applied by `npm run db:migrate` (also run before `next build`) and lazily at runtime. The managed `neon_auth` schema is never modified.
- **AI (optional):** `/api/ai` calls the App Generator inference endpoint server-side for recipe → item extraction and habit summaries. Disabled/quota states are shown in the UI.

## Environment (server-only)

See `.env.example`: `DATABASE_URL`, `NEON_AUTH_BASE_URL`, `NEON_AUTH_COOKIE_SECRET`, `APP_GENERATOR_AI_URL`, `APP_GENERATOR_AI_TOKEN`.

## Scripts

```bash
npm run dev        # local dev
npm run build      # migrate (if DATABASE_URL set) + next build
npm run db:migrate # apply migrations
```
