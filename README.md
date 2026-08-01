# FAQ Chatbot

A lightweight FAQ chatbot that matches user questions against a JSON-based knowledge base using **NLTK preprocessing + TF-IDF vectorization + Cosine Similarity**. Available as both a Flask web API and an interactive CLI.

## Features

- Text preprocessing pipeline: lowercasing, punctuation stripping, NLTK tokenization, stop-word removal, WordNet lemmatization
- TF-IDF vectorization (unigrams + bigrams) over FAQ questions, tags, and categories
- Cosine-similarity matching with a configurable confidence threshold
- Suggests related questions when no confident match is found
- Dynamically add new FAQs at runtime — the model retrains automatically
- Auto-reloads the FAQ dataset if `faq_data.json` changes on disk
- Usage metrics (total queries, match rate, average confidence)

## Project Structure

```
.
├── app.py            # Flask web server and REST API
├── cli_app.py         # Interactive terminal client
├── nlp_engine.py       # Core NLP matching engine (NLTK + TF-IDF + cosine similarity)
├── faq_data.json       # FAQ knowledge base (question, answer, category, tags)
├── requirements.txt
└── templates/
    └── index.html      # Web UI (not included — add your own, see note below)
```

## Setup

```bash
pip install -r requirements.txt
```

NLTK resources (`punkt`, `punkt_tab`, `stopwords`, `wordnet`) are downloaded automatically on first run if not already present.

## Usage

### Web app

```bash
python app.py
```

Then open `http://127.0.0.1:5000`.

> **Note:** `app.py` renders `templates/index.html`, which is not part of this repository. Add your own `templates/index.html` before running the web server, or the `/` route will raise a `TemplateNotFound` error.

### CLI

```bash
python cli_app.py
```

Commands inside the CLI:
- Type any question to get a match
- `stats` — show model statistics
- `list` — list all stored FAQs
- `add` — add a new FAQ interactively
- `exit` / `quit` / `q` — quit

## API Endpoints (`app.py`)

| Method | Endpoint          | Description                                  |
|--------|-------------------|-----------------------------------------------|
| GET    | `/`               | Web UI                                        |
| POST   | `/api/chat`       | Send `{"query": "..."}`, get best match       |
| GET    | `/api/faqs`       | List all FAQs and categories                  |
| POST   | `/api/faqs/add`   | Add a new FAQ (`question`, `answer`, `category`, `tags`) |
| GET    | `/api/stats`      | Engine and usage statistics                   |

## Known Issues & Fixes

- **Fixed:** `cli_app.py` previously initialized `NLPEngine()` with the default relative path `"faq_data.json"`, which silently failed to load the dataset (0 FAQs, no error) whenever the CLI was launched from a directory other than the project root. It now resolves the path relative to the script location, the same way `app.py` does.
- **Not fixed (needs your input):** `templates/index.html` is missing — required for the web UI to render.
- **Worth hardening before production:** `/api/faqs/add` has no authentication, so any caller can write to the FAQ dataset.

## Security Scan Note

All uploaded files were checked for hidden references to AI coding tools/editors (e.g. Cursor, Antigravity, Copilot, Windsurf) and for hidden/invisible Unicode characters. None were found — the code and data are clean.
