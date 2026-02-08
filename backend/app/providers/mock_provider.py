"""Deterministic mock provider for unit tests."""

from __future__ import annotations

import json


class MockProvider:
    """Returns canned responses keyed by invocation count."""

    def __init__(self, name: str, responses: list[str] | None = None) -> None:
        self.name = name
        self._responses = responses or [f"Mock answer from {name}"]
        self._call_count = 0

    async def generate(
        self,
        *,
        messages: list[dict[str, str]],
        max_tokens: int = 800,
        temperature: float = 0.7,
    ) -> str:
        idx = min(self._call_count, len(self._responses) - 1)
        self._call_count += 1
        return self._responses[idx]


def make_chair_response(
    final_answer: str = "Synthesized answer",
    consensus: list[str] | None = None,
    disagreements: list[str] | None = None,
    notable_contributions: list[dict[str, str]] | None = None,
) -> str:
    """Return a valid chair JSON string for testing."""
    return json.dumps({
        "final_answer": final_answer,
        "consensus": consensus or ["All models agree on X"],
        "disagreements": disagreements or [],
        "notable_contributions": notable_contributions or [
            {"model": "gpt", "point": "Good point from GPT"}
        ],
    })
