"""LLM provider registry."""

from __future__ import annotations

from typing import TYPE_CHECKING

from app.config import Settings
from app.providers.openai_provider import OpenAIProvider
from app.providers.anthropic_provider import AnthropicProvider
from app.providers.gemini_provider import GeminiProvider

if TYPE_CHECKING:
    from app.providers.base import LLMProvider


def build_provider_map(settings: Settings) -> dict[str, "LLMProvider"]:
    """Instantiate one provider per model name."""
    return {
        "gpt": OpenAIProvider(
            api_key=settings.openai_api_key,
            model=settings.openai_model,
            timeout=settings.request_timeout_s,
        ),
        "claude": AnthropicProvider(
            api_key=settings.anthropic_api_key,
            model=settings.anthropic_model,
            timeout=settings.request_timeout_s,
        ),
        "gemini": GeminiProvider(
            api_key=settings.gemini_api_key,
            model=settings.gemini_model,
            timeout=settings.request_timeout_s,
        ),
    }
