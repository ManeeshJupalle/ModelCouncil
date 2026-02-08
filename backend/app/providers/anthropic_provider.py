"""Anthropic provider using the official SDK."""

from __future__ import annotations

import asyncio
import logging

import anthropic
from anthropic import AsyncAnthropic

from app.utils.errors import ProviderError

logger = logging.getLogger(__name__)

_MAX_RETRIES = 2


class AnthropicProvider:
    """Wraps the Anthropic messages API."""

    name: str = "claude"

    def __init__(self, *, api_key: str, model: str, timeout: int = 60) -> None:
        self._model = model
        self._client = AsyncAnthropic(api_key=api_key, timeout=timeout)

    async def generate(
        self,
        *,
        messages: list[dict[str, str]],
        max_tokens: int = 800,
        temperature: float = 0.7,
    ) -> str:
        # Anthropic uses a separate `system` parameter instead of a system message
        system_text = ""
        user_messages: list[dict[str, str]] = []
        for msg in messages:
            if msg["role"] == "system":
                system_text = msg["content"]
            else:
                user_messages.append(msg)

        last_err: Exception | None = None
        for attempt in range(_MAX_RETRIES + 1):
            try:
                resp = await self._client.messages.create(
                    model=self._model,
                    max_tokens=max_tokens,
                    temperature=temperature,
                    system=system_text,
                    messages=user_messages,  # type: ignore[arg-type]
                )
                text = resp.content[0].text if resp.content else ""
                return text.strip()

            except anthropic.RateLimitError as exc:
                last_err = exc
                if attempt < _MAX_RETRIES:
                    wait = 2 ** attempt
                    logger.warning("Anthropic rate-limit (attempt %d), retrying in %ds", attempt, wait)
                    await asyncio.sleep(wait)

            except anthropic.APIStatusError as exc:
                if exc.status_code in {429, 500, 502, 503, 529} and attempt < _MAX_RETRIES:
                    last_err = exc
                    wait = 2 ** attempt
                    logger.warning("Anthropic %d (attempt %d), retrying in %ds", exc.status_code, attempt, wait)
                    await asyncio.sleep(wait)
                else:
                    raise ProviderError("claude", str(exc)) from exc

            except Exception as exc:
                raise ProviderError("claude", str(exc)) from exc

        raise ProviderError("claude", f"All retries exhausted: {last_err}")
