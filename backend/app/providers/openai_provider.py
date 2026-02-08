"""OpenAI provider using the official SDK."""

from __future__ import annotations

import asyncio
import logging

from openai import AsyncOpenAI, APITimeoutError, RateLimitError, APIStatusError

from app.utils.errors import ProviderError

logger = logging.getLogger(__name__)

_RETRYABLE_STATUS = {429, 500, 502, 503, 504}
_MAX_RETRIES = 2


class OpenAIProvider:
    """Wraps the OpenAI chat completions API."""

    name: str = "gpt"

    def __init__(self, *, api_key: str, model: str, timeout: int = 60) -> None:
        self._model = model
        self._client = AsyncOpenAI(api_key=api_key, timeout=timeout)

    async def generate(
        self,
        *,
        messages: list[dict[str, str]],
        max_tokens: int = 800,
        temperature: float = 0.7,
    ) -> str:
        last_err: Exception | None = None
        for attempt in range(_MAX_RETRIES + 1):
            try:
                resp = await self._client.chat.completions.create(
                    model=self._model,
                    messages=messages,  # type: ignore[arg-type]
                    max_tokens=max_tokens,
                    temperature=temperature,
                )
                text = resp.choices[0].message.content or ""
                return text.strip()

            except (RateLimitError, APITimeoutError) as exc:
                last_err = exc
                if attempt < _MAX_RETRIES:
                    wait = 2 ** attempt
                    logger.warning("OpenAI transient error (attempt %d), retrying in %ds", attempt, wait)
                    await asyncio.sleep(wait)

            except APIStatusError as exc:
                if exc.status_code in _RETRYABLE_STATUS and attempt < _MAX_RETRIES:
                    last_err = exc
                    wait = 2 ** attempt
                    logger.warning("OpenAI %d error (attempt %d), retrying in %ds", exc.status_code, attempt, wait)
                    await asyncio.sleep(wait)
                else:
                    raise ProviderError("gpt", str(exc)) from exc

            except Exception as exc:
                raise ProviderError("gpt", str(exc)) from exc

        raise ProviderError("gpt", f"All retries exhausted: {last_err}")
