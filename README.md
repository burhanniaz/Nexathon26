# PULSE — Adaptive Intelligence Feed

PULSE is a hackathon-ready Next.js application that demonstrates a transparent content recommendation engine: personal relevance first, popularity never.

## What it includes

- Personalized feed with like, save, skip and dislike feedback persisted in LocalStorage.
- Live interest affinity model with time-decayed feedback.
- Explainable score breakdowns, diversity-aware reranking, cold-start exploration and topic exclusions.
- Dashboard, trending-topic simulator and judge-friendly Algorithm Playground with three personas.
- API routes: `POST /api/feed`, `POST /api/feedback`, `GET /api/trending`, `GET /api/health`.

## Algorithm

Each candidate combines: interest match (35%), behaviour (20%), freshness (15%), relevant trend (10%), discovery (10%), and format preference (10%). A second deterministic reranking pass penalizes repeated authors/categories in the immediately preceding slots. User actions update bounded category and tag affinities (+3 likes, +5 saves, -1 skips, -4 dislikes) with exponential time decay.

## Run locally

```bash
npm install
npm run dev
npm test
npm run build
```

Open `http://localhost:3000`. No keys or environment variables are required.

## Deploy to Vercel

1. Push this folder to GitHub.
2. Import the repository in Vercel.
3. Keep the detected Next.js settings, with no environment variables.
4. Click **Deploy**.

The application uses relative API paths and needs no external persistence for the demo; browser preferences are intentionally stored in LocalStorage.

## Limitations

Demo content and trends are deterministic local data. Production deployments would replace them with validated content, authenticated user storage and an event pipeline.
