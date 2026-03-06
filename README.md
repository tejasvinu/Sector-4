# Sector 4

**F1 Intelligence Dashboard** — A virtual pitwall that ingests live timing from the [OpenF1 API](https://openf1.org), processes it through Next.js, and uses Google Gemini to deliver predictions, strategy recommendations, and technical analysis.

---

## Features

| Feature | Description |
|---------|-------------|
| **Memory-Backed Quali Predictor** | Predicts Q3 order from FP1–3 pace and tyre warm-up data. Learns from past mistakes via MongoDB. |
| **TruePace (Sandbagging Detector)** | Compares cornering vs straight-line speeds to flag teams running heavy fuel or turned-down deployment. |
| **Pitwall Comms** | Sentiment analysis of team radio transcripts — driver confidence, car issues, MGU-K complaints. |
| **Overcut/Undercut Assistant** | Tyre degradation modelling and crossover charts with plain-text strategy calls. |
| **Ghost Lap Narrator** | Compares two drivers’ laps by track distance; Gemini narrates the technical delta breakdown. |

---

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Database:** MongoDB Atlas
- **AI:** Google Gemini via Vercel AI SDK
- **Data:** OpenF1 REST API
- **UI:** Tailwind CSS, shadcn/ui, Recharts

---

## Setup

### Prerequisites

- Node.js 18+
- MongoDB Atlas cluster
- [Google AI Studio](https://aistudio.google.com) API key (Gemini)

### Install

```bash
npm install
```

### Environment Variables

Create `.env.local`:

```env
MONGODB_URI=mongodb+srv://...
GEMINI_API_KEY=...
# or: GOOGLE_GENERATIVE_AI_API_KEY=...
```

Optional:

```env
OPENF1_BASE_URL=https://api.openf1.org/v1
CRON_SECRET=...   # For /api/ingest cron (Vercel)
```

### Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## API Routes

| Route | Description |
|-------|-------------|
| `/api/health` | Health check and env config status |
| `/api/ingest` | Cron-triggered session ingestion (hourly) |
| `/api/predict` | Qualifying prediction endpoint |

---

## Project Structure

```
src/
├── app/           # Next.js App Router (pages, layouts, API)
├── actions/       # Server actions (ingest, predict, evaluate)
├── lib/           # OpenF1 client, AI prompts, telemetry utils
├── models/        # MongoDB schemas (race_weekends, predictions_memory, telemetry_cache)
└── types/         # TypeScript definitions
```

---

## Design System

Sector 4 follows a strict design system combining **Swiss typography** and **kinetic brutalism**. See `design_system.md` and `.agents/rules/project-guide.md` for full specs.

---

## Deploy

Optimized for [Vercel](https://vercel.com). Add the same env vars in project settings. Cron jobs for `/api/ingest` are configured in `vercel.json`.

---

## License

Private. All rights reserved.
