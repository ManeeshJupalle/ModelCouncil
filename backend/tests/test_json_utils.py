"""Tests for robust JSON extraction from messy LLM output."""

from app.orchestrator.json_utils import extract_json_object


class TestCleanJSON:
    def test_plain_json(self):
        text = '{"final_answer": "hello", "consensus": ["a"], "disagreements": [], "notable_contributions": []}'
        result = extract_json_object(text)
        assert result["final_answer"] == "hello"
        assert result["consensus"] == ["a"]

    def test_fenced_json(self):
        text = 'Here is the result:\n```json\n{"final_answer": "fenced", "consensus": []}\n```\nDone.'
        result = extract_json_object(text)
        assert result["final_answer"] == "fenced"

    def test_fenced_no_lang_tag(self):
        text = '```\n{"final_answer": "no_lang", "consensus": ["x"]}\n```'
        result = extract_json_object(text)
        assert result["final_answer"] == "no_lang"


class TestMessyJSON:
    def test_preamble_and_postamble(self):
        text = (
            "Sure! Here is the JSON output:\n"
            '{"final_answer": "with preamble", "consensus": ["yes"]}\n'
            "Hope that helps!"
        )
        result = extract_json_object(text)
        assert result["final_answer"] == "with preamble"

    def test_trailing_comma_in_array(self):
        text = '{"final_answer": "tc", "consensus": ["a", "b",], "disagreements": []}'
        result = extract_json_object(text)
        assert result["final_answer"] == "tc"
        assert result["consensus"] == ["a", "b"]

    def test_trailing_comma_in_object(self):
        text = '{"final_answer": "tc2", "consensus": [],}'
        result = extract_json_object(text)
        assert result["final_answer"] == "tc2"

    def test_nested_json_objects(self):
        text = (
            '{"final_answer": "nested", "consensus": [], "disagreements": [], '
            '"notable_contributions": [{"model": "gpt", "point": "good"}]}'
        )
        result = extract_json_object(text)
        assert result["final_answer"] == "nested"
        assert result["notable_contributions"][0]["model"] == "gpt"


class TestFallback:
    def test_no_json_returns_fallback(self):
        text = "This is just plain text with no JSON at all."
        result = extract_json_object(text)
        assert result["final_answer"] == text.strip()
        assert result["consensus"] == []
        assert result["disagreements"] == []
        assert result["notable_contributions"] == []

    def test_broken_json_returns_fallback(self):
        text = '{"final_answer": "broken, "consensus": }'
        result = extract_json_object(text)
        # Should still produce a dict with final_answer
        assert isinstance(result, dict)
        assert "final_answer" in result

    def test_empty_string_returns_fallback(self):
        result = extract_json_object("")
        assert result["final_answer"] == ""
        assert result["consensus"] == []
