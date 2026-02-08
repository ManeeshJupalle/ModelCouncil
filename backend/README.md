# Model Council Backend

FastAPI backend that orchestrates multi-LLM deliberation.

## Endpoints

### `GET /api/health`

Health check.

```bash
curl http://localhost:8000/api/health
# {"status":"ok"}
```

### `POST /api/ask_single`

Ask a single model.

```bash
curl -X POST http://localhost:8000/api/ask_single \
  -H "Content-Type: application/json" \
  -d '{"question": "What is quantum computing?", "model": "gpt"}'
```

Response:

```json
{
  "model": "gpt",
  "answer": "...",
  "meta": {
    "latency_ms": 1234,
    "provider_ok": true,
    "errors": []
  }
}
```

### `POST /api/ask_council`

Run the full 3-model council deliberation.

```bash
curl -X POST http://localhost:8000/api/ask_council \
  -H "Content-Type: application/json" \
  -d '{"question": "What is quantum computing?"}'
```

Response:

```json
{
  "final_answer": "...",
  "council_summary": {
    "consensus": ["..."],
    "disagreements": ["..."],
    "notable_contributions": [{"model": "gpt", "point": "..."}]
  },
  "models": {
    "gpt":    {"initial": "...", "refined": "..."},
    "claude": {"initial": "...", "refined": "..."},
    "gemini": {"initial": "...", "refined": "..."}
  },
  "meta": {
    "latency_ms": 8500,
    "providers_ok": {"gpt": true, "claude": true, "gemini": true, "chair": true},
    "errors": []
  }
}
```

## Running

```bash
pip install -e ".[dev]"
cp .env.example .env
# Fill in API keys in .env
uvicorn app.main:app --reload --port 8000
```

## Testing

```bash
pytest -v
```

Tests use mock providers and make no external API calls.
