# Deploy MoodFeed

1. Create a PostgreSQL database (Neon, Supabase, or Vercel Postgres).
2. Set `DATABASE_URL` in Vercel for Production, Preview, and Development. Never commit `.env.local`.
3. Run locally: `npm install`, `npm run db:push`, and `npm run db:seed`.
4. Import this repository into Vercel as a Next.js project; no custom build command is needed.
5. Verify `/api/health`, `/api/feed?user_id=ayesha`, then open the homepage.

## API examples

```bash
curl 'https://YOUR_URL/api/feed?user_id=ayesha&exploration=.4&freshness=.5'
curl -X POST https://YOUR_URL/api/event -H 'content-type: application/json' -d '{"user_id":"ayesha","post_id":"p1","type":"like"}'
curl -X POST https://YOUR_URL/api/trending -H 'content-type: application/json' -d '{"topic":"cricket","strength":.9,"duration_minutes":30}'
```
