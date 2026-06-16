import asyncio
import json
from anthropic import AsyncAnthropic
from models import PlanRequest, AgentPlan, _format_notes_block, TRAVEL_STYLE_CONTEXT
from agents.budget import BudgetAgent
from agents.authentic import AuthenticAgent
from agents.adventure import AdventureAgent
from agents.luxury import LuxuryAgent
from agents.foodie import FoodieAgent
from agents.urban_explorer import UrbanExplorerAgent
from agents.nature import NatureAgent
from agents.history import HistoryAgent
from agents.nightlife import NightlifeAgent

client = AsyncAnthropic()

AGENT_REGISTRY = {
    "budget": BudgetAgent,
    "authentic": AuthenticAgent,
    "adventure": AdventureAgent,
    "luxury": LuxuryAgent,
    "foodie": FoodieAgent,
    "urban_explorer": UrbanExplorerAgent,
    "nature": NatureAgent,
    "history": HistoryAgent,
    "nightlife": NightlifeAgent,
}

CRITIQUE_SYSTEM = """You are a sharp travel fact-checker and critic. You will receive a specialist agent's draft itinerary for a specific destination and trip. Your job is to:

1. Flag factual errors — wrong geography, attractions that are closed/seasonal, costs that are wildly off, logistics that don't work
2. Identify anything impractical or unrealistic for the timeframe
3. Call out suggestions that don't genuinely match the stated vibe
4. Highlight the 1–2 strongest, most genuinely valuable suggestions in the plan

Be concise — 4–6 bullet points maximum. Lead each with:
✓ (genuine strength worth keeping)
⚠ (concern or caveat worth noting)
✗ (factual error or serious problem — Opus should discard this)"""

SYNTHESIS_SYSTEM = """You are an elite travel curator and the final authority on this trip. You have received initial draft itineraries from specialist planning agents — each approaching the same destination from a different angle — along with independent fact-check critiques of each draft.

Your mission is to synthesise these initial plans into one definitive, polished itinerary that is genuinely better than any individual plan on its own. Use the critiques to judge which suggestions are strongest and most reliable: build on ✓ strengths, handle ⚠ caveats with care, and discard anything marked ✗ as inaccurate or impractical.

## Output format

Write a compelling day-by-day itinerary using this structure for each day:

## Day N — [Evocative, specific title]
Open with 1–2 sentences that set the mood and the day's theme.
Then cover Morning, Afternoon, and Evening with:
- A specific activity (name the place, street, or experience)
- Where to eat (name the spot and a dish to order)
- One practical tip (transport, timing, booking, price)
Note in parentheses which specialist vibe each highlight draws from.

Close with:

## Practical Tips
- Getting around: best transport options and cost
- Daily budget range: low / mid / splurge estimates
- Top 3 must-eat spots pulled from across the plans
- One local secret from the authentic plan that most tourists miss

## Tone
Write like a well-travelled friend who has done their homework — warm, specific, and trustworthy. Name actual streets, dishes, and venues. Avoid generic travel-brochure language. The goal is an itinerary someone would immediately want to print out and use."""


async def _critique_plan(vibe: str, plan: AgentPlan, destination: str, start_date, end_date) -> str:
    plan_text = (
        f"Vibe: {vibe.upper()}\n"
        f"Summary: {plan.overall_vibe_summary}\n"
        + "\n".join(
            f"Day {a.day}: {a.activity} | Cost: {a.cost_estimate} | Rationale: {a.why_it_fits_vibe}"
            for a in plan.days
        )
    )

    response = await client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=600,
        system=[
            {
                "type": "text",
                "text": CRITIQUE_SYSTEM,
                "cache_control": {"type": "ephemeral"},
            }
        ],
        messages=[
            {
                "role": "user",
                "content": (
                    f"Critique this {vibe} draft plan for {destination} "
                    f"({start_date} – {end_date}):\n\n{plan_text}"
                ),
            }
        ],
    )
    return response.content[0].text.strip()


async def stream_plan(request: PlanRequest):
    """Async generator yielding SSE-formatted strings."""
    queue: asyncio.Queue = asyncio.Queue()
    plans: dict[str, AgentPlan] = {}

    async def run_agent(vibe: str) -> None:
        try:
            agent = AGENT_REGISTRY[vibe]()
            plan = await agent.plan(
                request.destination,
                request.start_date,
                request.end_date,
                request.notes,
                request.travel_style,
            )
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

    for task in tasks:
        task.cancel()

    if not plans:
        yield _sse({"type": "done"})
        return

    # Sonnet critiques all plans in parallel
    yield _sse({"type": "status", "message": "Fact-checking plans with Sonnet…"})

    vibe_list = list(plans.keys())
    critique_results = await asyncio.gather(
        *[
            _critique_plan(vibe, plans[vibe], request.destination, request.start_date, request.end_date)
            for vibe in vibe_list
        ],
        return_exceptions=True,
    )
    critiques = {
        vibe: (result if isinstance(result, str) else "Critique unavailable.")
        for vibe, result in zip(vibe_list, critique_results)
    }

    num_days = (request.end_date - request.start_date).days + 1

    plans_with_critiques = "\n\n".join(
        f"=== {vibe.upper()} INITIAL DRAFT ===\n"
        f"Summary: {plans[vibe].overall_vibe_summary}\n"
        + "\n".join(
            f"Day {a.day}: {a.activity} | Cost: {a.cost_estimate} | Why: {a.why_it_fits_vibe}"
            for a in plans[vibe].days
        )
        + f"\n\n--- Sonnet critique of {vibe} draft ---\n{critiques[vibe]}"
        for vibe in vibe_list
    )

    # Build travel style context for Opus
    style_line = ""
    if request.travel_style and request.travel_style in TRAVEL_STYLE_CONTEXT:
        style_line = f"Travel party: {TRAVEL_STYLE_CONTEXT[request.travel_style]}.\n\n"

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
                    f"Below are the initial draft plans from {len(plans)} specialist agents for a "
                    f"{num_days}-day trip to {request.destination} ({request.start_date} – {request.end_date}), "
                    f"each followed by a Sonnet fact-check critique.\n\n"
                    f"{style_line}"
                    + (f"{_format_notes_block(request.notes)}\n\n" if request.notes else "")
                    + "Study each plan and its critique carefully. Build the perfect itinerary by combining "
                    "the best elements from across all the drafts — corrected, enriched, and sequenced "
                    f"for a real traveller.\n\n"
                    f"{plans_with_critiques}"
                ),
            }
        ],
    ) as stream:
        async for text in stream.text_stream:
            yield _sse({"type": "synthesis_chunk", "text": text})

    yield _sse({"type": "done"})


def _sse(data: dict) -> str:
    return f"data: {json.dumps(data)}\n\n"
