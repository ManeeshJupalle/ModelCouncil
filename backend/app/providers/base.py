"""Common interface every LLM provider must satisfy."""

from __future__ import annotations

from typing import Protocol, runtime_checkable


@runtime_checkable
class LLMProvider(Protocol):
    """Minimal async LLM provider contract."""

    name: str

    async def generate(
        self,
        *,
        messages: list[dict[str, str]],
        max_tokens: int = 800,
        temperature: float = 0.7,
    ) -> str:
        """Return the model's text completion."""
        ...
