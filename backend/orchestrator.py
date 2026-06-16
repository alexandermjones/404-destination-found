import asyncio
import json
from anthropic import AsyncAnthropic
from models import PlanRequest, AgentPlan
from agents.budget import BudgetAgent
from agents.authentic import AuthenticAgent
from agents.adventure import AdventureAgent
from agents.luxury import LuxuryAgent
from agents.foodie import FoodieAgent

client = AsyncAnthropic()

AGENT_REGISTRY = {
    "budget": BudgetAgent,
    "authentic": AuthenticAgent,
    "adventure": AdventureAgent,
    "luxury": LuxuryAgent,
    "foodie": FoodieAgent,
}

SYNTHESIS_SYSTEM = """You are a master travel curator. You receive several vibe-based itineraries for the same destination and timeframe, each crafted by a specialist agent. Your job is to synthesise the very best elements from each plan into one coherent, compelling itinerary that a real traveller would love.

Format your response as a day-by-day itinerary using clear markdown headers (## Day N — Title). For each day, select the strongest activity from across the specialist plans, noting which vibe it came from in parentheses. Mix vibes across days for variety. End with a ## Practical Tips section covering budget, transport, and top food spots drawn from the plans.

Write in an enthusiastic, warm tone as if recommending to a friend."""


async def stream_plan(request: PlanRequest):
    """Async generator yielding SSE-formatted strings."""
    queue: asyncio.Queue = asyncio.Queue()
    plans: dict[str, AgentPlan] = {}

    async def run_agent(vibe: str) -> None:
        try:
            agent = AGENT_REGISTRY[vibe]()
            plan = await agent.plan(request.destination, request.start_date, request.end_date)
            await queue.put(("success", vibe, plan))
        except Exception as exc:
            await queue.put(("error", vibe, str(exc)))

    tasks = [asyncio.create_task(run_agent(vibe)) for vibe in request.vibes]

    for _ in range(len(request.vibes)):
        event_type, vibe, data = await queue.get()
        if event_type == "success":
            plans[vibe] = data
            yield _sse({"type": "agent_done", "vibe": vibe, "plan": data.model_dump()})
        else:
            yield _sse({"type": "agent_error", "vibe": vibe, "error": data})

    # Cancel any remaining tasks (shouldn't be any, but just in case)
    for task in tasks:
        task.cancel()

    if not plans:
        yield _sse({"type": "done"})
        return

    # Build synthesis prompt from all successful plans
    plans_text = "\n\n".join(
        f"=== {vibe.upper()} SPECIALIST PLAN ===\n"
        f"Summary: {plan.overall_vibe_summary}\n"
        + "\n".join(
            f"Day {a.day}: {a.activity} | Cost: {a.cost_estimate} | Why: {a.why_it_fits_vibe}"
            for a in plan.days
        )
        for vibe, plan in plans.items()
    )

    num_days = (request.end_date - request.start_date).days + 1

    async with client.messages.stream(
        model="claude-opus-4-7",
        max_tokens=12000,
        thinking={"type": "adaptive"},
        system=[
            {
                "type": "text",
                "text": SYNTHESIS_SYSTEM,
                "cache_control": {"type": "ephemeral"},
            }
        ],
        messages=[
            {
                "role": "user",
                "content": (
                    f"Synthesise the best {num_days}-day itinerary to {request.destination} "
                    f"({request.start_date} – {request.end_date}) from these specialist plans:\n\n"
                    f"{plans_text}"
                ),
            }
        ],
    ) as stream:
        async for text in stream.text_stream:
            yield _sse({"type": "synthesis_chunk", "text": text})

    yield _sse({"type": "done"})


def _sse(data: dict) -> str:
    return f"data: {json.dumps(data)}\n\n"
