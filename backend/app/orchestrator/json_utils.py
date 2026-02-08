"""Robust JSON extraction from potentially messy LLM output."""

from __future__ import annotations

import json
import re


def extract_json_object(text: str) -> dict:
    """Extract the first JSON object from *text*.

    Handles:
    - JSON wrapped in ```json ... ``` fences
    - Extra preamble / postamble text
    - Minor trailing commas (best‑effort)

    If extraction fails completely, returns a safe fallback with the raw text
    as ``final_answer`` and empty lists for the summary fields.
    """
    fallback = _make_fallback(text)

    # 1. Try fenced code block first
    fence_match = re.search(r"```(?:json)?\s*\n?(.*?)```", text, re.DOTALL)
    if fence_match:
        candidate = fence_match.group(1).strip()
        result = _try_parse(candidate)
        if result is not None:
            return result

    # 2. Find the first { ... } span (greedy on the closing brace)
    brace_match = re.search(r"\{", text)
    if brace_match:
        start = brace_match.start()
        # Walk forward to find the matching closing brace
        depth = 0
        end = start
        in_string = False
        escape = False
        for i in range(start, len(text)):
            ch = text[i]
            if escape:
                escape = False
                continue
            if ch == "\\":
                escape = True
                continue
            if ch == '"':
                in_string = not in_string
                continue
            if in_string:
                continue
            if ch == "{":
                depth += 1
            elif ch == "}":
                depth -= 1
                if depth == 0:
                    end = i + 1
                    break

        if end > start:
            candidate = text[start:end]
            result = _try_parse(candidate)
            if result is not None:
                return result

    return fallback


def _try_parse(text: str) -> dict | None:
    """Attempt JSON parse, with a trailing‑comma fixup pass."""
    # First try raw
    try:
        obj = json.loads(text)
        if isinstance(obj, dict):
            return obj
    except json.JSONDecodeError:
        pass

    # Strip trailing commas before } or ]
    cleaned = re.sub(r",\s*([}\]])", r"\1", text)
    try:
        obj = json.loads(cleaned)
        if isinstance(obj, dict):
            return obj
    except json.JSONDecodeError:
        pass

    return None


def _make_fallback(raw_text: str) -> dict:
    return {
        "final_answer": raw_text.strip(),
        "consensus": [],
        "disagreements": [],
        "notable_contributions": [],
    }
