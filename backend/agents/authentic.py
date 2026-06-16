from agents.base import BaseAgent


class AuthenticAgent(BaseAgent):
    def __init__(self):
        super().__init__(
            vibe="authentic",
            vibe_description=(
                "Deeply local, authentic travel. Avoid tourist traps entirely. "
                "Focus on neighbourhood life, local hangouts, family-run restaurants, "
                "cultural festivals, traditional crafts, and experiences locals actually enjoy. "
                "Include specific local neighbourhoods, non-touristy restaurants, and hidden gems."
            ),
        )
