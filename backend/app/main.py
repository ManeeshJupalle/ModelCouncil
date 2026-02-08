"""FastAPI application entry point."""

from __future__ import annotations

import logging
import uuid

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import get_settings
from app.logging_conf import setup_logging
from app.schemas import (
    AskCouncilRequest,
    AskCouncilResponse,
    AskSingleRequest,
    AskSingleResponse,
)
from app.providers import build_provider_map
from app.orchestrator.council import run_single, run_council

settings = get_settings()
setup_logging(settings.log_level)
logger = logging.getLogger(__name__)

app = FastAPI(title="Model Council", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Build providers lazily so the app can start without valid keys
_provider_map: dict | None = None


def _get_providers() -> dict:
    global _provider_map
    if _provider_map is None:
        _provider_map = build_provider_map(settings)
    return _provider_map


@app.get("/api/health")
async def health():
    return {"status": "ok"}


@app.post("/api/ask_single", response_model=AskSingleResponse)
async def ask_single(body: AskSingleRequest, request: Request):
    request_id = str(uuid.uuid4())[:8]
    logger.info("ask_single request_id=%s model=%s", request_id, body.model, extra={"request_id": request_id})

    result = await run_single(
        question=body.question,
        model=body.model,
        provider_map=_get_providers(),
        max_tokens=settings.max_tokens,
        temperature=settings.temperature_initial,
    )
    return AskSingleResponse(**result)


@app.post("/api/ask_council", response_model=AskCouncilResponse)
async def ask_council(body: AskCouncilRequest, request: Request):
    request_id = str(uuid.uuid4())[:8]
    logger.info("ask_council request_id=%s", request_id, extra={"request_id": request_id})

    result = await run_council(
        question=body.question,
        provider_map=_get_providers(),
        chair_provider=settings.chair_model_provider,
        max_tokens=settings.max_tokens,
        temperature_initial=settings.temperature_initial,
        temperature_chair=settings.temperature_chair,
    )
    return AskCouncilResponse(**result)


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.exception("Unhandled error: %s", exc)
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error. Check logs for details."},
    )
