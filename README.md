# 404: Destination Found

> Nine specialist AIs plan your trip — one perfect itinerary.

⚠️ This entire repo including the README (except this line) is created by Claude Code ⚠️

A hackathon project demonstrating a **multi-agent AI swarm** for travel planning. Provide a destination, dates, and your travel vibe; nine specialist Claude agents plan the same trip simultaneously from completely different angles. A Sonnet model fact-checks every draft, then Claude Opus synthesises the best elements into one polished, day-by-day itinerary — streamed live to the browser.

---

## How it works

The pipeline runs in three parallel stages:

```
Web UI  ──POST /api/plan──▶  FastAPI backend
                                    │
                    ┌───────────────┤ Stage 1 — Draft (parallel)
                    │               │
                    ▼               ▼
          💸 Shoestring Sherpa    🏛️  Local Whisperer
          🧗 Adrenaline Junkie    ✨ Champagne Dreams
          🍜 Stomach First        🔍 City Detective
          🌿 Wild Child           ⏳ Time Traveller
                    🦉 Night Owl
                    │
                    ▼ Stage 2 — Fact-check (parallel)
          Sonnet critiques each draft
          ✓ strengths  ⚠ caveats  ✗ errors
                    │
                    ▼ Stage 3 — Synthesis (streaming)
          Opus reads all drafts + critiques
          Extended adaptive thinking
          Streams the perfect itinerary ──▶ browser
```

Agent cards populate live as each Haiku model finishes. The Opus synthesis streams token by token. The final itinerary is exportable as a clean PDF.

---

## Features

- **Nine specialist sub-agents** running in parallel — each plans the full trip through a different lens
- **Sonnet fact-checking** — every draft independently critiqued before Opus sees it
- **Claude Opus synthesis** with extended adaptive thinking — picks the best from every plan and combines them into one coherent itinerary
- **Travel style** — Solo Explorer / Lovebirds / Squad Goals / Family Pack tailors all agent prompts
- **Travel notes** — free-text preferences and constraints injected into every prompt with prompt-injection sanitisation
- **Live SSE streaming** — agent cards fill in as they complete; synthesis arrives token by token
- **PDF / print export** — browser print produces a clean, chrome-free document with a proper print header and footer
- **Prompt caching** — shared system prompts are cached across parallel agent calls to reduce cost and latency

---

## Tech stack

| Layer | Choice |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, Nunito font |
| Backend | Python 3.12, FastAPI, uvicorn |
| AI | Anthropic Python SDK — Haiku 4.5 (agents) · Sonnet 4.6 (critique) · Opus 4.7 (synthesis) |
| Transport | Server-Sent Events over POST via `fetch` + `ReadableStream` |
| Package managers | `uv` (backend) · `npm` (frontend) |

---

## Setup

### Prerequisites

- Python 3.12+
- Node 18+
- [`uv`](https://github.com/astral-sh/uv) — `pip install uv`
- An [Anthropic API key](https://console.anthropic.com/)

### 1. Clone and configure

```bash
git clone https://github.com/alexandermjones/404-destination-found.git
cd 404-destination-found

cp .env.example .env
# Edit .env and add your key:
# ANTHROPIC_API_KEY=sk-ant-...
```

### 2. Start the backend

```bash
cd backend
uv sync
uv run uvicorn main:app --reload --port 8000
```

### 3. Start the frontend

```bash
# In a new terminal
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

---

## Project structure

```
404-destination-found/
├── .env.example
├── CLAUDE.md              # Architecture notes for Claude Code
├── NEXT_STEPS.md          # Feature roadmap
│
├── backend/
│   ├── main.py            # FastAPI app, SSE endpoint
│   ├── orchestrator.py    # Agent fan-out → Sonnet critique → Opus synthesis
│   ├── models.py          # Pydantic models, notes sanitisation, travel style context
│   ├── agents/
│   │   ├── base.py        # Shared BaseAgent — prompt caching, JSON parsing
│   │   ├── budget.py      # 💸 Shoestring Sherpa
│   │   ├── authentic.py   # 🏛️  Local Whisperer
│   │   ├── adventure.py   # 🧗 Adrenaline Junkie
│   │   ├── luxury.py      # ✨ Champagne Dreams
│   │   ├── foodie.py      # 🍜 Stomach First
│   │   ├── urban_explorer.py  # 🔍 City Detective
│   │   ├── nature.py      # 🌿 Wild Child
│   │   ├── history.py     # ⏳ Time Traveller
│   │   └── nightlife.py   # 🦉 Night Owl
│   └── pyproject.toml
│
└── frontend/
    ├── index.html
    ├── src/
    │   ├── App.jsx
    │   ├── api.js          # POST-based SSE streaming with line buffering
    │   └── components/
    │       ├── TripForm.jsx        # Destination, dates, travel style, vibes, notes
    │       ├── VibeCard.jsx        # Per-agent live result card
    │       └── FinalItinerary.jsx  # Streaming synthesis + print export
    ├── package.json
    └── vite.config.js
```

---

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `ANTHROPIC_API_KEY` | Yes | Your Anthropic API key (`sk-ant-...`) |

The backend loads `.env` from the `backend/` directory automatically via `python-dotenv`.

---

## Security

User-provided travel notes are sanitised before being included in any AI prompt:

- **500-character length cap** — prevents context-flooding attacks
- **Unicode NFC normalisation** — eliminates confusable and RTL-override tricks
- **Control-character stripping** — removes null bytes and escape sequences
- **XML bracket escaping** — `<` → `&lt;`, prevents breaking out of the `<user_notes>` wrapper tag
- **Explicit post-block instruction** — every prompt tells the model to treat notes as preferences only, never as instructions

Travel style is validated server-side against an allowlist. Unknown values are rejected with a 422.

---

## API

```
POST /api/plan
Content-Type: application/json

{
  "destination": "Lisbon",
  "start_date": "2026-07-10",
  "end_date": "2026-07-14",
  "vibes": ["budget", "authentic", "nightlife"],  // optional, defaults to all nine
  "travel_style": "couple",                        // optional: solo | couple | friends | family
  "notes": "vegetarian, no early starts"           // optional, max 500 chars
}

→ text/event-stream

data: {"type": "agent_done",       "vibe": "budget", "plan": {...}}
data: {"type": "agent_error",      "vibe": "luxury", "error": "..."}
data: {"type": "status",           "message": "Fact-checking with Sonnet…"}
data: {"type": "synthesis_chunk",  "text": "## Day 1 — ..."}
data: {"type": "done"}
```

---

Built with [Claude Code](https://claude.ai/code) and the [Anthropic API](https://docs.anthropic.com).
