import os
from dotenv import load_dotenv

load_dotenv()  # searches cwd and up — works whether .env is in backend/ or repo root

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from models import PlanRequest
from orchestrator import stream_plan

app = FastAPI(title="Chaotic Travel Planner")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["POST", "GET"],
    allow_headers=["*"],
)


@app.post("/api/plan")
async def plan(request: PlanRequest):
    return StreamingResponse(
        stream_plan(request),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@app.get("/api/health")
async def health():
    return {"status": "ok"}
