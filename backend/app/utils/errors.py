"""Custom exception types for the Model Council backend."""

from __future__ import annotations


class ProviderError(Exception):
    """An LLM provider returned an error or timed out."""

    def __init__(self, provider: str, message: str) -> None:
        self.provider = provider
        self.message = message
        super().__init__(f"[{provider}] {message}")
