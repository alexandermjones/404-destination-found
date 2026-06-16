from agents.base import BaseAgent


class LuxuryAgent(BaseAgent):
    def __init__(self):
        super().__init__(
            vibe="luxury",
            vibe_description=(
                "High-end luxury travel. Recommend Michelin-starred restaurants, boutique five-star hotels, "
                "private tours, spa treatments, exclusive experiences, and first-class transport. "
                "Name specific luxury venues, price points are no object. "
                "Each day should feel indulgent and effortlessly elegant."
            ),
        )
