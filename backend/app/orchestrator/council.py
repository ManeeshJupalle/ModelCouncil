"""Core orchestration logic for single‑model and council flows."""

from __future__ import annotations

import asyncio
import logging
from typing import Any

from app.orchestrator.prompts import (
    round0_system,
    round1_system,
    round1_user,
    CHAIR_SYSTEM,
    chair_user,
)
from app.orchestrator.json_utils import extract_json_object
from app.providers.base import LLMProvider
from app.utils.errors import ProviderError
from app.utils.timing import Timer

logger = logging.getLogger(__name__)

MODEL_KEYS = ["gpt", "claude", "gemini"]


# ── Single model ─────────────────────────────────────────────────────

async def run_single(
    question: str,
    model: str,
    provider_map: dict[str, LLMProvider],
    *,
    max_tokens: int = 800,
    temperature: float = 0.7,
) -> dict[str, Any]:
    timer = Timer()
    errors: list[dict[str, str]] = []
    provider = provider_map[model]
    try:
        answer = await provider.generate(
            messages=[
                {"role": "system", "content": round0_system(model)},
                {"role": "user", "content": question},
            ],
            max_tokens=max_tokens,
            temperature=temperature,
        )
        ok = True
    except ProviderError as exc:
        answer = f"Error: {exc.message}"
        ok = False
        errors.append({"provider": exc.provider, "message": exc.message})

    return {
        "model": model,
        "answer": answer,
        "meta": {
            "latency_ms": timer.elapsed_ms,
            "provider_ok": ok,
            "errors": errors,
        },
    }


# ── Council ──────────────────────────────────────────────────────────

async def run_council(
    question: str,
    provider_map: dict[str, LLMProvider],
    *,
    chair_provider: str = "openai",
    max_tokens: int = 800,
    temperature_initial: float = 0.7,
    temperature_chair: float = 0.5,
) -> dict[str, Any]:
    timer = Timer()
    providers_ok: dict[str, bool] = {k: True for k in MODEL_KEYS}
    providers_ok["chair"] = True
    errors: list[dict[str, str]] = []

    round0: dict[str, str] = {}
    round1: dict[str, str] = {}
    models_output: dict[str, dict[str, str]] = {k: {"initial": "", "refined": ""} for k in MODEL_KEYS}

    # ── Round 0: independent answers (parallel) ──────────────────────
    async def _round0(key: str) -> None:
        provider = provider_map[key]
        try:
            text = await provider.generate(
                messages=[
                    {"role": "system", "content": round0_system(key)},
                    {"role": "user", "content": question},
                ],
                max_tokens=max_tokens,
                temperature=temperature_initial,
            )
            round0[key] = text
            models_output[key]["initial"] = text
        except ProviderError as exc:
            round0[key] = f"[Error from {key}: {exc.message}]"
            models_output[key]["initial"] = round0[key]
            providers_ok[key] = False
            errors.append({"provider": exc.provider, "message": exc.message})

    await asyncio.gather(*[_round0(k) for k in MODEL_KEYS])

    # ── Round 1: cross‑critique + refinement (parallel) ──────────────
    async def _round1(key: str) -> None:
        if not providers_ok[key]:
            # Skip refinement if the model failed in round 0
            round1[key] = round0[key]
            models_output[key]["refined"] = round0[key]
            return
        other_answers = {k: v for k, v in round0.items() if k != key}
        provider = provider_map[key]
        try:
            text = await provider.generate(
                messages=[
                    {"role": "system", "content": round1_system(key)},
                    {"role": "user", "content": round1_user(question, other_answers)},
                ],
                max_tokens=max_tokens,
                temperature=temperature_initial,
            )
            round1[key] = text
            models_output[key]["refined"] = text
        except ProviderError as exc:
            round1[key] = round0[key]  # fall back to initial answer
            models_output[key]["refined"] = round0[key]
            providers_ok[key] = False
            errors.append({"provider": exc.provider, "message": exc.message})

    await asyncio.gather(*[_round1(k) for k in MODEL_KEYS])

    # ── Chair synthesis ──────────────────────────────────────────────
    # Map provider name (e.g. "openai") to a model key for lookup
    chair_key_map = {"openai": "gpt", "anthropic": "claude", "gemini": "gemini"}
    chair_key = chair_key_map.get(chair_provider, chair_provider)
    if chair_key not in provider_map:
        chair_key = "gpt"  # safe default

    chair = provider_map[chair_key]
    try:
        chair_raw = await chair.generate(
            messages=[
                {"role": "system", "content": CHAIR_SYSTEM},
                {"role": "user", "content": chair_user(question, round0, round1)},
            ],
            max_tokens=max_tokens,
            temperature=temperature_chair,
        )
    except ProviderError as exc:
        providers_ok["chair"] = False
        errors.append({"provider": f"chair ({exc.provider})", "message": exc.message})
        chair_raw = ""

    # Parse chair output
    if chair_raw:
        parsed = extract_json_object(chair_raw)
    else:
        parsed = {
            "final_answer": "The chair model failed to produce a synthesis. See individual model answers below.",
            "consensus": [],
            "disagreements": [],
            "notable_contributions": [],
        }

    return {
        "final_answer": parsed.get("final_answer", chair_raw),
        "council_summary": {
            "consensus": parsed.get("consensus", []),
            "disagreements": parsed.get("disagreements", []),
            "notable_contributions": parsed.get("notable_contributions", []),
        },
        "models": models_output,
        "meta": {
            "latency_ms": timer.elapsed_ms,
            "providers_ok": providers_ok,
            "errors": errors,
        },
    }
