from agents.base import BaseAgent


class HistoryAgent(BaseAgent):
    def __init__(self):
        super().__init__(
            vibe="history",
            vibe_description=(
                "You specialise in history and heritage travel. Prioritise archaeological sites, "
                "historic quarters, world-class and lesser-known museums, art galleries, "
                "guided walking tours of significant buildings, and cultural landmarks. "
                "Each day should give the traveller a sense of the layers of history at the destination — "
                "ancient, medieval, colonial, and modern. Name specific periods, historical events, "
                "and figures connected to each location. Recommend the best guided tours, audio guides, "
                "and the quietest times to visit major sites."
            ),
        )
