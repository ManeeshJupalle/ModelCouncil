# Model Council

A multi-LLM deliberation app. Ask a question and get answers from three AI models (OpenAI GPT, Anthropic Claude, Google Gemini) that critique each other before a chair model synthesizes the best combined answer.

## How It Works

1. **Round 0 (Independent Answers):** All three models answer the question independently in parallel.
2. **Round 1 (Cross-Critique):** Each model reviews the other two answers, identifies weaknesses, and produces a refined answer.
3. **Chair Synthesis:** A chair model reconciles all outputs into a final answer with a structured summary of consensus, disagreements, and notable contributions.

## Quick Start

### Prerequisites

- Python 3.11+
- Node.js 18+
- API keys for OpenAI, Anthropic, and Google Gemini

### 1. Backend

```bash
cd backend

# Create virtual environment
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate

# Install dependencies
pip install -e ".[dev]"

# Configure environment
cp .env.example .env
# Edit .env and add your API keys

# Run the server
uvicorn app.main:app --reload --port 8000
```

### 2. Frontend

```bash
cd frontend

npm install
npm run dev
```

Open http://localhost:5173 in your browser.

### 3. Run Tests

```bash
cd backend
pytest
```

## Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `OPENAI_API_KEY` | Yes | - | OpenAI API key |
| `ANTHROPIC_API_KEY` | Yes | - | Anthropic API key |
| `GEMINI_API_KEY` | Yes | - | Google Gemini API key |
| `OPENAI_MODEL` | No | `gpt-4.1-mini` | OpenAI model to use |
| `ANTHROPIC_MODEL` | No | `claude-sonnet-4-20250514` | Anthropic model to use |
| `GEMINI_MODEL` | No | `gemini-2.0-flash` | Gemini model to use |
| `CHAIR_MODEL_PROVIDER` | No | `openai` | Which provider runs chair synthesis |
| `REQUEST_TIMEOUT_S` | No | `60` | HTTP timeout per provider call |
| `MAX_TOKENS` | No | `800` | Max tokens per response |
| `TEMPERATURE_INITIAL` | No | `0.7` | Temperature for rounds 0 and 1 |
| `TEMPERATURE_CHAIR` | No | `0.5` | Temperature for chair synthesis |

## Safety

- API keys are loaded server-side only. Never expose them to the frontend.
- The Vite dev server proxies `/api` requests to the backend, so keys stay on the server.

## Cost Awareness

Each council query makes **7 LLM calls** (3 round-0 + 3 round-1 + 1 chair). With default token caps (~800 tokens each), expect roughly:
- ~5,600 output tokens per query across all providers
- Input tokens vary by question length and cross-critique context

## Screenshots

<!-- Add screenshots here -->

## Architecture

```
frontend/ (React + Vite)
   |
   |--- /api proxy --->  backend/ (FastAPI)
                            |
                            |--- providers/  (OpenAI, Anthropic, Gemini)
                            |--- orchestrator/  (council protocol)
```
