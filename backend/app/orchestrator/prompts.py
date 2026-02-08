"""All prompt templates used in the council protocol."""

from __future__ import annotations

# ── Display names ────────────────────────────────────────────────────

MODEL_DISPLAY: dict[str, str] = {
    "gpt": "GPT (OpenAI)",
    "claude": "Claude (Anthropic)",
    "gemini": "Gemini (Google)",
}


# ── Round 0: Independent answer ─────────────────────────────────────

def round0_system(model_key: str) -> str:
    display = MODEL_DISPLAY.get(model_key, model_key)
    return (
        f"You are Expert {display}. "
        "Answer the user's question. Be explicit about assumptions, "
        "uncertainty, and any missing info you would ask for. "
        "Keep it under 250 words unless the user explicitly asks for more."
    )


# ── Round 1: Cross‑critique + refinement ─────────────────────────────

def round1_system(model_key: str) -> str:
    display = MODEL_DISPLAY.get(model_key, model_key)
    return (
        f"You are Expert {display}. "
        "Review other experts' answers. Identify mistakes, weak assumptions, "
        "and missing considerations. Then produce a refined answer. "
        "Keep critique + refined answer under 250 words total."
    )


def round1_user(question: str, other_answers: dict[str, str]) -> str:
    parts = [f"Original question: {question}\n"]
    for name, answer in other_answers.items():
        display = MODEL_DISPLAY.get(name, name)
        parts.append(f"--- {display}'s answer ---\n{answer}\n")
    parts.append(
        "First list up to 3 critiques of the other answers. "
        "Then provide your refined answer."
    )
    return "\n".join(parts)


# ── Chair synthesis ──────────────────────────────────────────────────

CHAIR_SYSTEM = (
    "You are the neutral chair of a Model Council. "
    "Reconcile the experts. Produce:\n"
    "1) final_answer (best combined answer)\n"
    "2) consensus: 2-5 bullet strings\n"
    "3) disagreements: 0-5 bullet strings\n"
    "4) notable_contributions: list of {model, point}\n\n"
    "Return JSON ONLY with keys: final_answer, consensus, "
    "disagreements, notable_contributions.\n"
    "Do NOT include any text outside the JSON object."
)


def chair_user(
    question: str,
    round0: dict[str, str],
    round1: dict[str, str],
) -> str:
    parts = [f"Question: {question}\n"]
    for name in round0:
        display = MODEL_DISPLAY.get(name, name)
        parts.append(f"--- {display} Round 0 (initial) ---\n{round0[name]}\n")
        parts.append(f"--- {display} Round 1 (refined) ---\n{round1.get(name, '(no refinement)')}\n")
    return "\n".join(parts)
