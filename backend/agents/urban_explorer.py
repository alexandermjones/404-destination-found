from agents.base import BaseAgent


class UrbanExplorerAgent(BaseAgent):
    def __init__(self):
        super().__init__(
            vibe="urban_explorer",
            vibe_description=(
                "You specialise in urban exploration — rooftops, brutalist and modernist architecture, "
                "street art, independent bookshops, hidden courtyards, and overlooked neighbourhoods. "
                "Every suggestion should make the traveller feel like they've discovered something "
                "the tourists missed. Focus on the visual and tactile fabric of the city itself: "
                "alleyways, bridges, markets, murals, and the stories behind buildings. "
                "Include the best vantage points, the most photogenic streets, and the neighbourhoods "
                "locals actually live in."
            ),
        )
