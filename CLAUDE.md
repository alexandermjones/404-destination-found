# 404: Destination Found

A hackathon project: a multi-agent swarm web app that generates parallel travel itineraries with different "vibes" for a given location and timeframe, then synthesises them into one optimised plan.

## Concept

The user provides a **destination** and **travel dates**. An orchestrator agent fans out to several specialist sub-agents in parallel — each planning the same trip through a different lens (budget, authentic local, adventure, luxury, foodie, …). The orchestrator then combines the best elements of each plan into a single, coherent itinerary.

## Architecture

```
Web UI (React + Vite)
    │
    ▼
FastAPI backend
    │
    ▼
Orchestrator Agent  (claude-opus-4-7)
    ├── Budget Agent        (claude-haiku-4-5-20251001)
    ├── Authentic Agent     (claude-haiku-4-5-20251001)
    ├── Adventure Agent     (claude-haiku-4-5-20251001)
    ├── Luxury Agent        (claude-haiku-4-5-20251001)
    └── Foodie Agent        (claude-haiku-4-5-20251001)
            │
            ▼
    Synthesis step  →  Final itinerary (streamed back to UI)
```

- Sub-agents run **in parallel** via `asyncio.gather` to minimise latency.
- The orchestrator uses **extended thinking** to reason about trade-offs when combining plans.
- All Claude calls use **prompt caching** on shared system prompts to reduce token cost.
- Results stream back to the browser via **Server-Sent Events (SSE)**.

## Tech Stack

| Layer | Choice |
|---|---|
| Frontend | React 18 + Vite, Tailwind CSS |
| Backend | Python 3.12, FastAPI, `uvicorn` |
| AI | Anthropic Python SDK (`anthropic`) |
| Async | `asyncio` + `anyio` |
| Package mgr | `uv` (backend), `npm` (frontend) |

## Project Structure

```
chaotic-travel-planner/
├── CLAUDE.md
├── backend/
│   ├── main.py               # FastAPI app, SSE endpoint
│   ├── orchestrator.py       # Orchestrator agent logic
│   ├── agents/
│   │   ├── base.py           # Shared agent interface & prompt caching setup
│   │   ├── budget.py
│   │   ├── authentic.py
│   │   ├── adventure.py
│   │   ├── luxury.py
│   │   └── foodie.py
│   ├── models.py             # Pydantic request/response models
│   └── pyproject.toml
└── frontend/
    ├── index.html
    ├── src/
    │   ├── main.jsx
    │   ├── App.jsx
    │   ├── components/
    │   │   ├── TripForm.jsx      # Location + date inputs
    │   │   ├── PlanStream.jsx    # SSE consumer, live output
    │   │   ├── VibeCard.jsx      # Per-agent plan display
    │   │   └── FinalItinerary.jsx
    │   └── api.js
    ├── package.json
    └── vite.config.js
```

## Running the App

```bash
# Backend
cd backend
uv run uvicorn main:app --reload --port 8000

# Frontend (separate terminal)
cd frontend
npm run dev       # starts on http://localhost:5173
```

The frontend proxies `/api/*` to `localhost:8000` via Vite config.

## Key Implementation Rules

### Claude API usage
- Always use **prompt caching** (`cache_control: {"type": "ephemeral"}`) on system prompts shared across agents — they are identical per-request so will hit the cache on every sub-agent call after the first.
- Use `claude-haiku-4-5-20251001` for sub-agents (speed + cost), `claude-opus-4-7` for the orchestrator synthesis step (reasoning quality).
- Sub-agent calls must be launched with `asyncio.gather` so they run concurrently, not sequentially.
- Never block the event loop — all Anthropic SDK calls use the async client (`AsyncAnthropic`).
- Stream the orchestrator's synthesis response back via SSE; sub-agent results can be sent as discrete SSE events as they complete.

### Agent design
- Each specialist agent receives: destination, dates, and a single-sentence vibe definition — nothing else. Keep system prompts short and cacheable.
- Agents return structured JSON (`day`, `activity`, `cost_estimate`, `why_it_fits_vibe`).
- The orchestrator's synthesis prompt includes all agent outputs in a single user message; use extended thinking (`thinking: {"type": "enabled", "budget_tokens": 5000}`) so trade-off reasoning is explicit.

### API contract
```
POST /api/plan
{
  "destination": "Lisbon",
  "start_date": "2026-07-10",
  "end_date": "2026-07-14",
  "vibes": ["budget", "authentic", "adventure"]   // optional, defaults to all five
}

SSE stream events:
  { "type": "agent_done", "vibe": "budget", "plan": {...} }
  { "type": "agent_done", "vibe": "authentic", "plan": {...} }
  ...
  { "type": "synthesis_chunk", "text": "..." }   // streamed tokens
  { "type": "done" }
```

### Frontend
- Use `EventSource` to consume the SSE stream.
- Render each `agent_done` event immediately as a `VibeCard` so the user sees partial results.
- Show a loading skeleton per vibe until its event arrives.
- Synthesis output renders incrementally from `synthesis_chunk` events.

### Error handling
- If a sub-agent fails, log the error and continue — the orchestrator synthesises from whichever agents succeeded.
- Surface partial failures gracefully in the UI ("Adventure plan unavailable").

## Environment Variables

```
ANTHROPIC_API_KEY=sk-...
```

Set in a `.env` file at repo root (never commit it). The backend loads it via `python-dotenv`.

## Development Notes

- This is a hackathon build — prioritise working demo over polish.
- No database; all state is in-memory per request.
- No auth; single-user local demo.
- Keep the UI minimal — the interesting part is the agent output, not the chrome.
