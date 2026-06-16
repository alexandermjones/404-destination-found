import json
from anthropic import AsyncAnthropic
from models import AgentPlan, DayActivity, _format_notes_block, TRAVEL_STYLE_CONTEXT

client = AsyncAnthropic()  # reads ANTHROPIC_API_KEY from env at request time

# Cached across all agent calls within a request — same text, same cache key.
SHARED_INSTRUCTIONS = """You are a specialist travel planner. You must respond with ONLY valid JSON — no markdown fences, no explanation.

Schema:
{
  "days": [
    {
      "day": 1,
      "activity": "Specific activity description including venue/location names",
      "cost_estimate": "e.g. '$0', '$5-15', '$50+'",
      "why_it_fits_vibe": "One sentence explaining why this suits the vibe"
    }
  ],
  "overall_vibe_summary": "2-sentence summary of the overall trip vibe and approach"
}

Rules:
- Include every day of the trip (one object per day)
- Be specific: name actual places, neighbourhoods, dishes, experiences
- cost_estimate covers the full day's activities excluding accommodation"""


class BaseAgent:
    def __init__(self, vibe: str, vibe_description: str):
        self.vibe = vibe
        self.vibe_description = vibe_description

    async def plan(
        self,
        destination: str,
        start_date,
        end_date,
        notes: str | None = None,
        travel_style: str | None = None,
    ) -> AgentPlan:
        num_days = (end_date - start_date).days + 1

        user_content = (
            f"Plan a {num_days}-day {self.vibe} trip to {destination} "
            f"from {start_date} to {end_date}. "
            f"Provide one entry per day (days 1 through {num_days})."
        )

        if travel_style and travel_style in TRAVEL_STYLE_CONTEXT:
            user_content += f"\n\nTravel party: {TRAVEL_STYLE_CONTEXT[travel_style]}."

        if notes:
            user_content += f"\n\n{_format_notes_block(notes)}"

        response = await client.messages.create(
            model="claude-haiku-4-5-20251001",
            max_tokens=2048,
            system=[
                {
                    "type": "text",
                    "text": SHARED_INSTRUCTIONS,
                    "cache_control": {"type": "ephemeral"},
                },
                {
                    "type": "text",
                    "text": f"Your specialist vibe: {self.vibe_description}",
                    "cache_control": {"type": "ephemeral"},
                },
            ],
            messages=[{"role": "user", "content": user_content}],
        )

        raw = response.content[0].text.strip()
        # Strip accidental markdown fences
        if raw.startswith("```"):
            raw = raw.split("```")[1]
            if raw.startswith("json"):
                raw = raw[4:]
            raw = raw.strip()

        data = json.loads(raw)
        return AgentPlan(
            vibe=self.vibe,
            destination=destination,
            days=[DayActivity(**d) for d in data["days"]],
            overall_vibe_summary=data["overall_vibe_summary"],
        )
