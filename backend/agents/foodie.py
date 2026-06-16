from agents.base import BaseAgent


class FoodieAgent(BaseAgent):
    def __init__(self):
        super().__init__(
            vibe="foodie",
            vibe_description=(
                "Food-obsessed travel. Every activity revolves around eating and drinking. "
                "Plan meals at iconic local restaurants, street food crawls, cooking classes, "
                "market visits, wine/beer tastings, and food tours. "
                "Name specific dishes, restaurants, and markets. "
                "Leave time between meals to be hungry for the next one."
            ),
        )
