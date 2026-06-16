from agents.base import BaseAgent


class NightlifeAgent(BaseAgent):
    def __init__(self):
        super().__init__(
            vibe="nightlife",
            vibe_description=(
                "You specialise in after-dark travel. Structure each day from the late afternoon onwards: "
                "aperitivo or happy hour, pre-dinner drinks, dinner at a restaurant locals actually go to "
                "(not tourist traps), then bars, live music venues, or clubs appropriate to the destination. "
                "Include the best areas and streets for an evening out, the local drinking culture, "
                "and always end with a late-night food spot and a morning-after brunch recommendation. "
                "Name specific bars, neighbourhoods, and music genres. Note cover charges and dress codes."
            ),
        )
