"""Google Gemini provider using the google-genai SDK."""

from __future__ import annotations

import asyncio
import logging

from google import genai
from google.genai import types as genai_types

from app.utils.errors import ProviderError

logger = logging.getLogger(__name__)

_MAX_RETRIES = 2


class GeminiProvider:
    """Wraps the Google GenAI SDK for Gemini models."""

    name: str = "gemini"

    def __init__(self, *, api_key: str, model: str, timeout: int = 60) -> None:
        self._model = model
        self._timeout = timeout
        self._api_key = api_key
        self._client: genai.Client | None = None

    def _get_client(self) -> genai.Client:
        if self._client is None:
            self._client = genai.Client(api_key=self._api_key)
        return self._client

    async def generate(
        self,
        *,
        messages: list[dict[str, str]],
        max_tokens: int = 800,
        temperature: float = 0.7,
    ) -> str:
        # Build system instruction and user contents from the messages list
        system_text = ""
        contents: list[genai_types.Content] = []
        for msg in messages:
            if msg["role"] == "system":
                system_text = msg["content"]
            else:
                role = "user" if msg["role"] == "user" else "model"
                contents.append(
                    genai_types.Content(
                        role=role,
                        parts=[genai_types.Part(text=msg["content"])],
                    )
                )

        config = genai_types.GenerateContentConfig(
            temperature=temperature,
            max_output_tokens=max_tokens,
            system_instruction=system_text or None,
        )

        last_err: Exception | None = None
        for attempt in range(_MAX_RETRIES + 1):
            try:
                client = self._get_client()
                resp = await asyncio.wait_for(
                    asyncio.to_thread(
                        client.models.generate_content,
                        model=self._model,
                        contents=contents,
                        config=config,
                    ),
                    timeout=self._timeout,
                )
                text = resp.text or ""
                return text.strip()

            except asyncio.TimeoutError as exc:
                last_err = exc
                if attempt < _MAX_RETRIES:
                    wait = 2 ** attempt
                    logger.warning("Gemini timeout (attempt %d), retrying in %ds", attempt, wait)
                    await asyncio.sleep(wait)

            except Exception as exc:
                err_str = str(exc).lower()
                is_transient = any(tok in err_str for tok in ("429", "500", "503", "overloaded"))
                if is_transient and attempt < _MAX_RETRIES:
                    last_err = exc
                    wait = 2 ** attempt
                    logger.warning("Gemini transient error (attempt %d), retrying in %ds", attempt, wait)
                    await asyncio.sleep(wait)
                else:
                    raise ProviderError("gemini", str(exc)) from exc

        raise ProviderError("gemini", f"All retries exhausted: {last_err}")
