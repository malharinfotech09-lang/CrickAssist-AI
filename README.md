# CricAssist AI — umpire training academy

**Problem:** Local cricket participants need fast, clear rule references during a disputed decision. A plain LLM may hallucinate or mix formats.

**Solution:** A responsive cricket dashboard calls a backend REST API. The server validates the question, converts it to a TF-IDF vector, ranks curated rule notes with cosine similarity and a small, explainable intent boost, filters format, then returns the best evidence. The optional LLM receives only the selected notes plus the question. The frontend displays the actual JSON, retrieval match scores, latency, and sources. Similarity scores are not probabilities of correctness.

## Start locally (Windows/macOS/Linux)

1. Install Node.js 22 or newer and extract this project.
2. Open a terminal inside the project folder.
3. Run `npm test` then `npm run build` then `npm start`.
4. Open http://localhost:3000 in a browser. No dependencies or paid API keys required.
5. Start a practice or mock test. Choose MCQ answers, review rule-based explanations, and open **How it works** to see real API JSON. Use AI rule assistant to ask follow-up questions.

The no-key live demo runs retrieval-only: the displayed answer is assembled from authored, paraphrased rule notes. It is not an LLM response. When the LLM is configured, answers are generated from retrieved context. Neither mode is an official umpiring system. The small index covers a few topics only, and MCC summaries may differ from competition-specific conditions.

## Enable the LLM with Ollama (real RAG)

Install Ollama from https://ollama.com/download, start the desktop app/service, and download the model:
```sh
ollama pull llama3.2
```
The easiest setup (Windows, macOS or Linux):
```sh
npm run ollama
```
Open http://localhost:3000. The launcher automatically builds the app and uses the local endpoint at http://127.0.0.1:11434/v1 and Llama 3.2. The server checks model availability. MCQ scoring remains deterministic even when a model is connected. Use **Ask AI for a deeper explanation** after grading a question.

Alternatively, configure the server manually:

**PowerShell**
```powershell
$env:LLM_BASE_URL="http://localhost:11434/v1"
$env:LLM_MODEL="llama3.2"
npm start
```

**macOS/Linux**
```sh
LLM_BASE_URL=http://localhost:11434/v1 LLM_MODEL=llama3.2 npm start
```

For an alternative OpenAI-compatible provider, set LLM_BASE_URL, LLM_MODEL, and LLM_API_KEY as server-side environment variables. Never commit credentials or store keys in frontend code. The hosted preview does not expose credentials or call a locally installed model. Ollama execution is not verified here. The optional LLM path falls back to evidence-only if the provider fails.

## Architecture

Browser UI -> POST /api/ask -> validate -> vectorize -> retrieve notes -> optional LLM -> JSON response -> source cards / request inspector.

- public/index.html, styles.css, app.js: cricket-themed interactive UI and real fetch() calls.
- src/rules.js: original paraphrased notes with source URLs and practice scenarios.
- src/retrieval.js: sparse TF-IDF vectors, cosine similarity, limited format filtering, intent boosts and abstention.
- src/api.js: validation, JSON endpoints, optional LLM, fallback and request trace.
- src/quiz.js: 30 authored four-option questions, topic filters and deterministic server grading.
- public/quiz.js: interactive quiz dashboard, practice mode, mock test, results, retry mistakes and browser-local progress.
- scripts/start-ollama.mjs: local launcher for Llama 3.2.
- scripts/build.mjs: packs static UI and modules into one Worker-compatible entry and creates a downloadable source ZIP.
- server.mjs: local Node HTTP adapter using the same built backend as deployment.
- tests/api.test.js: unit and API tests for supported scenario retrieval, format and validation.
- Dockerfile and .github/workflows/ci-cd.yml: automate tests/build/container publication. The workflow is supplied but must be run from your own GitHub repository; the pipeline view is explicitly a simulation. Publishing an image is continuous delivery, not continuous deployment.

## API

GET /api/health -> status, index count, model configuration.
GET /api/llm -> live model availability probe.
GET /api/quiz/catalog -> total and topic counts.
GET /api/quiz?category=All&level=All&count=10 -> randomized questions (no answer key).
POST /api/quiz/grade -> answers array with question id and zero-based choice; returns correctness and official rule reference.
GET /api/rules -> rule notes and scenarios.
POST /api/ask -> question and format (T20, ODI, Test, All).
```sh
curl -X POST http://localhost:3000/api/ask -H "Content-Type: application/json" -d '{"question":"A batter is caught on a free hit. Is the batter out?","format":"T20"}'
```

## CI/CD

Create your own GitHub repository (or use an empty existing one). Extract the ZIP into a folder and open a terminal there, then run:
```bash
git init
git add .
git commit -m "Build CricAssist AI umpire training academy"
git branch -M main
git remote add origin <YOUR_GITHUB_REPOSITORY_URL>
git push -u origin main
```
If the remote already contains commits, clone it first and copy the project files into that checkout, then commit and push. Do not force-push. GitHub Actions executes npm test, npm run build and docker build. The pipeline publishes the tagged image to GitHub Container Registry only if you set the repository variable PUBLISH_IMAGE=true. Image publication is opt-in to avoid unintentional registry usage. Verify GitHub plan quotas and package permissions. For local Docker: docker build -t cricassist-ai . then docker run -p 3000:3000 cricassist-ai.

## Evaluation and resume

Run npm run verify. These tests target retrieval correctness on six authored scenarios, not representative accuracy across all cricket questions. For a stronger resume, build a separate eval set, verify answers from source documents, and compare LLM-only vs retrieved-context LLM response accuracy without inventing metrics. Report only observed results.

Sample resume bullet after you run and understand the project:
- Built a cricket rules assistant with an interactive frontend, backend REST API, TF-IDF rule retrieval, source references, and an optional Ollama LLM generation path; implemented automated API tests and Docker/GitHub Actions continuous-delivery workflow.

The live hosted demo uses JavaScript instead of the earlier suggested Python/FAISS stack to share one small dependency-free backend across the browser demo and local server. TF-IDF is sparse lexical vector retrieval, not dense semantic embeddings.

## Sources and limitations

MCC Laws of Cricket: https://www.lords.org/mcc/the-laws-of-cricket
ICC Men's T20I Playing Conditions (referenced edition, clause 21.19): https://images.icc-cricket.com/image/upload/prd/rz8dfczzfiwa0pwzmcs3.pdf#page=36

Rule notes are paraphrases, not a complete indexed PDF or a live/current rules feed. There is no live score data. Local history is stored in the browser only. General rule notes are not separate ODI/Test playing-conditions documents. The optional LLM might still hallucinate; source notes are evidence, not verified output citations. 

## Training scope

The academy includes 30 original MCQs based on 11 indexed rule summaries. Practice mode grades one answer at a time; mock mode grades the completed answer set. Both use the curated answer key, not generated scoring. LLM explanations use retrieved rules and the verified decision when a known quiz question is asked. The bank is an educational sample, not an official certification exam or comprehensive playing-conditions dataset. Progress stays in the current browser and is not synced across devices.

## Verify on your computer before publishing

Run `npm run verify` to run the automated test suite, build the portable application, and execute frontend-to-backend smoke checks without any LLM or paid service.

For the actual model check, start Ollama and run:

```bash
ollama pull llama3.2
npm run verify:ollama
npm run ollama
```

The verification script calls your model API, retrieves a source-backed rule, and requires a real non-empty Llama 3.2 response. It exits with an error if the model is unavailable or the assistant falls back to evidence-only mode. The mock model tests cover the integration logic but do not measure real LLM factual accuracy.

The app has no external npm dependencies and needs no paid API key. GitHub Actions and container registry usage depend on your account's free quotas. No personal GitHub credentials are included.
