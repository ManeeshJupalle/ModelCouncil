"""Tests for the council orchestrator using mock providers."""

import json
import pytest

from app.orchestrator.council import run_single, run_council
from app.providers.mock_provider import MockProvider, make_chair_response


def _make_provider_map(chair_json: str | None = None) -> dict[str, MockProvider]:
    """Build a provider map of mocks.

    Each mock returns a distinct initial answer on the first call and
    a distinct refined answer on the second call. The "gpt" mock also
    doubles as the chair, so it gets a third response with valid JSON.
    """
    gpt_responses = ["GPT initial answer", "GPT refined answer"]
    if chair_json:
        gpt_responses.append(chair_json)

    return {
        "gpt": MockProvider("gpt", gpt_responses),
        "claude": MockProvider("claude", ["Claude initial answer", "Claude refined answer"]),
        "gemini": MockProvider("gemini", ["Gemini initial answer", "Gemini refined answer"]),
    }


class TestRunSingle:
    @pytest.mark.asyncio
    async def test_returns_correct_shape(self):
        providers = _make_provider_map()
        result = await run_single("What is 2+2?", "gpt", providers)

        assert result["model"] == "gpt"
        assert result["answer"] == "GPT initial answer"
        assert result["meta"]["provider_ok"] is True
        assert result["meta"]["latency_ms"] >= 0
        assert result["meta"]["errors"] == []

    @pytest.mark.asyncio
    async def test_each_model_can_answer(self):
        providers = _make_provider_map()
        for key in ("gpt", "claude", "gemini"):
            result = await run_single("test", key, providers)
            assert result["model"] == key
            assert key.capitalize() in result["answer"] or key.upper() in result["answer"]


class TestRunCouncil:
    @pytest.mark.asyncio
    async def test_full_council_shape(self):
        chair_json = make_chair_response(
            final_answer="The answer is 4.",
            consensus=["All agree 2+2=4"],
            disagreements=[],
            notable_contributions=[{"model": "gpt", "point": "Fast arithmetic"}],
        )
        providers = _make_provider_map(chair_json)

        result = await run_council(
            "What is 2+2?",
            providers,
            chair_provider="gpt",
        )

        # Top-level keys
        assert "final_answer" in result
        assert "council_summary" in result
        assert "models" in result
        assert "meta" in result

        # Final answer from chair
        assert result["final_answer"] == "The answer is 4."

        # Council summary
        summary = result["council_summary"]
        assert isinstance(summary["consensus"], list)
        assert isinstance(summary["disagreements"], list)
        assert isinstance(summary["notable_contributions"], list)

        # Models have initial and refined
        for key in ("gpt", "claude", "gemini"):
            assert "initial" in result["models"][key]
            assert "refined" in result["models"][key]
            assert len(result["models"][key]["initial"]) > 0

        # Meta
        assert result["meta"]["latency_ms"] >= 0
        assert result["meta"]["providers_ok"]["gpt"] is True
        assert result["meta"]["providers_ok"]["claude"] is True
        assert result["meta"]["providers_ok"]["gemini"] is True

    @pytest.mark.asyncio
    async def test_council_round0_parallel(self):
        """All three models should have been called for round 0."""
        chair_json = make_chair_response()
        providers = _make_provider_map(chair_json)

        result = await run_council("test", providers, chair_provider="gpt")

        assert "GPT initial" in result["models"]["gpt"]["initial"]
        assert "Claude initial" in result["models"]["claude"]["initial"]
        assert "Gemini initial" in result["models"]["gemini"]["initial"]

    @pytest.mark.asyncio
    async def test_council_round1_refinement(self):
        """All three models should have refined answers after round 1."""
        chair_json = make_chair_response()
        providers = _make_provider_map(chair_json)

        result = await run_council("test", providers, chair_provider="gpt")

        assert "GPT refined" in result["models"]["gpt"]["refined"]
        assert "Claude refined" in result["models"]["claude"]["refined"]
        assert "Gemini refined" in result["models"]["gemini"]["refined"]

    @pytest.mark.asyncio
    async def test_council_uses_chair_json_parsing(self):
        """Verify the chair JSON is parsed into council_summary."""
        chair_json = make_chair_response(
            final_answer="Synthesized",
            consensus=["Point A", "Point B"],
            notable_contributions=[{"model": "gemini", "point": "Great insight"}],
        )
        providers = _make_provider_map(chair_json)
        result = await run_council("test", providers, chair_provider="gpt")

        assert result["final_answer"] == "Synthesized"
        assert "Point A" in result["council_summary"]["consensus"]
        assert result["council_summary"]["notable_contributions"][0]["model"] == "gemini"

    @pytest.mark.asyncio
    async def test_council_chair_fenced_json(self):
        """Chair returns JSON inside a code fence - should still parse."""
        inner = make_chair_response(final_answer="Fenced answer")
        fenced = f"Here is my analysis:\n```json\n{inner}\n```\nEnd."
        providers = {
            "gpt": MockProvider("gpt", ["GPT r0", "GPT r1", fenced]),
            "claude": MockProvider("claude", ["Claude r0", "Claude r1"]),
            "gemini": MockProvider("gemini", ["Gemini r0", "Gemini r1"]),
        }
        result = await run_council("test", providers, chair_provider="gpt")
        assert result["final_answer"] == "Fenced answer"
