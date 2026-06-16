from agents.base import BaseAgent


class AdventureAgent(BaseAgent):
    def __init__(self):
        super().__init__(
            vibe="adventure",
            vibe_description=(
                "High-energy adventure travel. Prioritise physical activities, outdoor experiences, "
                "and adrenaline: hiking, cycling, water sports, rock climbing, extreme tours. "
                "Include specific trails, operators, and difficulty levels. "
                "Each day should have at least one active outdoor challenge."
            ),
        )
