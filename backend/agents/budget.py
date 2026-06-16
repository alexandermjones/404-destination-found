from agents.base import BaseAgent


class BudgetAgent(BaseAgent):
    def __init__(self):
        super().__init__(
            vibe="budget",
            vibe_description=(
                "Ultra-budget travel. Every suggestion must be free or very cheap. "
                "Prioritise hostels, street food, free museums and parks, public transport, "
                "and local markets. Maximise experiences per dollar spent. "
                "Include specific cheap eats (under $5) and free attractions."
            ),
        )
