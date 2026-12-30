# GitHub Pages demo

1. In the repository, open **Settings → Pages → Build and deployment → Source → GitHub Actions**.
2. Push changes to main. The Deploy CricAssist Demo workflow validates the existing backend, builds the static demo, tests it and releases it to Pages. It can also be run manually.
3. For this repository the expected website is https://malharinfotech09-lang.github.io/CrickAssist-AI/ — wait for the deployment job to succeed first.

The demo supports practice, mock tests, scoring, progress, rule search and actual TF-IDF retrieval in the browser. It does **not** run Node.js, send requests to a backend server, or generate LLM answers. The answer key is visible in the browser source; this is training, not an examination platform.

For full Node.js REST APIs, RAG with Llama 3.2 and Ollama, clone the project and run:

```powershell
ollama pull llama3.2
npm.cmd run verify:ollama
npm.cmd run ollama
```

Open http://localhost:3000. No paid API key is needed for the local model.

To build and test the static edition locally:

```
node scripts/build-pages.mjs
node scripts/smoke-pages.mjs
```

The generated website is in dist/pages. The CI/CD workflow deploys this artifact, not the server code.
