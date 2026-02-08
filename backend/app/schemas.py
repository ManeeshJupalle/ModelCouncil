"""Pydantic request / response models for the API."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field


# ── Requests ─────────────────────────────────────────────────────────

class AskSingleRequest(BaseModel):
    question: str = Field(..., min_length=1, max_length=5000)
    model: Literal["gpt", "claude", "gemini"]


class AskCouncilRequest(BaseModel):
    question: str = Field(..., min_length=1, max_length=5000)


# ── Shared sub‑models ────────────────────────────────────────────────

class ProviderError(BaseModel):
    provider: str
    message: str


class SingleMeta(BaseModel):
    latency_ms: int
    provider_ok: bool
    errors: list[ProviderError] = []


class CouncilMeta(BaseModel):
    latency_ms: int
    providers_ok: dict[str, bool]  # gpt/claude/gemini/chair
    errors: list[ProviderError] = []


class NotableContribution(BaseModel):
    model: Literal["gpt", "claude", "gemini"]
    point: str


class CouncilSummary(BaseModel):
    consensus: list[str] = []
    disagreements: list[str] = []
    notable_contributions: list[NotableContribution] = []


class ModelOutput(BaseModel):
    initial: str = ""
    refined: str = ""


# ── Responses ────────────────────────────────────────────────────────

class AskSingleResponse(BaseModel):
    model: str
    answer: str
    meta: SingleMeta


class AskCouncilResponse(BaseModel):
    final_answer: str
    council_summary: CouncilSummary
    models: dict[str, ModelOutput]
    meta: CouncilMeta
