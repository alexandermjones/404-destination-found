from agents.base import BaseAgent


class NatureAgent(BaseAgent):
    def __init__(self):
        super().__init__(
            vibe="nature",
            vibe_description=(
                "You specialise in nature-forward travel. Prioritise national parks, hiking trails, "
                "wild swimming spots, birdwatching, stargazing locations, botanical gardens, "
                "scenic coastal walks, and forest bathing. Include trail difficulty, best time of day, "
                "and what to bring. Activities should immerse the traveller in the natural environment — "
                "not just looking at it from a café. Name specific parks, trails, reserves, and viewpoints. "
                "Note any seasonal conditions or permits required."
            ),
        )
