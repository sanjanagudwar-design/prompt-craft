# Prompt Craft

> **Speak your idea. Craft your prompt.**

A clean, mobile-friendly web app that turns rough typed or spoken ideas in **Marathi (मराठी)**, **Hindi (हिन्दी)**, **English**, or a mix into clear, structured, ready-to-use prompts for AI tools like **Claude** and **ChatGPT**.

---

## Features

- **Multilingual Voice & Text Input**: Choose **Marathi (`mr-IN`)**, **Hindi (`hi-IN`)**, or **English (`en-IN`)**. Type directly or tap the mic button (Web Speech API) — your text stays fully editable, with typing as a fallback.
- **"This is what I understood" Confirmation**: Reviews your rough idea in your chosen language and lets you edit/correct the interpretation before generating.
- **2–3 Short, Skippable Clarifying Questions**: Optional quick inputs for **Goal**, **Audience**, and **Output Format** (with one-tap suggestion chips).
- **Dual-Language Final Prompt**: Displays the polished prompt in **English by default**, with a toggle to view your chosen language (Marathi / Hindi).
- **One-Click Actions**: **Copy**, inline **Edit**, and **Regenerate** buttons.
- **"What Was Improved" Breakdown**: Lists the exact prompt-engineering upgrades made.
- **Graceful Sample Mode**: If no `ANTHROPIC_API_KEY` is set (or when hosted statically on GitHub Pages), the app automatically uses built-in sample responses so it always works.
- **SEO Ready**: Meta tags, Open Graph preview, Twitter Card, favicon, and social preview SVG (`public/og-image.svg`).

---

## Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, JavaScript, HTML5, CSS3, Lucide Icons
- **Voice Input**: Browser Web Speech API (`mr-IN`, `hi-IN`, `en-IN`)
- **Backend API**: Node.js REST APIs as **Netlify Functions** (`netlify/functions/`)
- **AI**: Anthropic Claude API (key kept strictly server-side in environment variables)

---

## Project Structure

```text
prompt-craft/
├── index.html                        # SEO, Open Graph, Twitter Card & Devanagari fonts
├── netlify.toml                      # Build config, functions bundler & SPA redirects
├── .env.example                      # Safe env var template (never commit .env!)
├── public/
│   ├── favicon.svg
│   └── og-image.svg
├── netlify/functions/
│   ├── _shared/
│   │   ├── claude.mjs                # Server-side Claude API client
│   │   └── samples.mjs               # Sample fallback responses (en, hi, mr)
│   ├── health.mjs                    # GET  /api/health
│   ├── understand.mjs                # POST /api/understand
│   └── craft.mjs                     # POST /api/craft
├── scripts/
│   └── test-functions.mjs            # Quick API verification script
├── src/
│   ├── App.jsx
│   ├── components/                   # Header, StepIndicator, LanguageSelector, Steps
│   ├── hooks/useSpeechRecognition.js # Web Speech API hook
│   └── lib/                          # api.js, languages.js, sampleFallback.js
└── .github/workflows/deploy.yml      # GitHub Pages auto-deploy workflow
```

---

## Local Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables (optional — Sample Mode works without a key)**
   ```bash
   cp .env.example .env
   ```
   Open `.env` and add your Claude API key:
   ```env
   ANTHROPIC_API_KEY=your_anthropic_api_key_here
   ```
   > **Security:** `.env` is listed in `.gitignore`. Never commit it to GitHub or put your API key in frontend code.

3. **Run locally**
   - **Frontend only (uses Sample Mode fallback):**
     ```bash
     npm run dev
     ```
     Open `http://localhost:5173`.
   - **Full stack with Netlify Functions (supports Live Claude API):**
     ```bash
     npx netlify-cli dev
     ```
     Open `http://localhost:8888`.

4. **Build for production**
   ```bash
   npm run build
   ```

---

## Testing the API

### Option 1: Built-in Node test script (no server needed)
```bash
npm run test:api
```

### Option 2: Test with `curl` (while `npx netlify-cli dev` is running on port 8888)
```bash
# Health check
curl http://localhost:8888/api/health

# Understand step (Marathi example)
curl -X POST http://localhost:8888/api/understand \
  -H "Content-Type: application/json" \
  -d '{"idea":"माझ्या दुकानासाठी इंस्टाग्राम पोस्ट लिही","language":"mr"}'

# Craft final prompt step
curl -X POST http://localhost:8888/api/craft \
  -H "Content-Type: application/json" \
  -d '{"idea":"Write a cold email for web design","understood":"Persuasive outreach email","answers":{"goal":"Book a call","audience":"Local businesses","format":"Short email"},"language":"en"}'
```

### Option 3: Test in Postman / Thunder Client
1. Set method to `POST` and URL to `http://localhost:8888/api/understand` (or `/api/craft`).
2. Under **Headers**, add `Content-Type: application/json`.
3. Under **Body → raw → JSON**, paste:
   ```json
   {
     "idea": "Mujhe Python seekhne ke liye 30 day plan chahiye",
     "language": "hi"
   }
   ```
4. Click **Send** and inspect the JSON response.

---

## Push to GitHub Using a Personal Access Token (PAT)

> **Never paste your real token into committed files or share it publicly.**

1. On GitHub, go to **Settings → Developer settings → Personal access tokens → Tokens (classic)** (or Fine-grained tokens).
2. Generate a token with `repo` permission (and `workflow` if pushing `.github/workflows/deploy.yml`).
3. Create an empty repository on GitHub (for example, `prompt-craft`).
4. Push from your project folder:
   ```bash
   git add .
   git commit -m "Initial commit: Prompt Craft"
   git branch -M main
   git remote add origin https://github.com/<YOUR_USERNAME>/prompt-craft.git
   git push -u origin main
   ```
   When Git asks for your **Password**, paste your **GitHub Personal Access Token** (not your GitHub account password).

   Or set the remote URL with your token for that push (remove it from remote afterward if you prefer not to keep it in `.git/config`):
   ```bash
   git remote set-url origin https://<YOUR_USERNAME>:<YOUR_GITHUB_TOKEN>@github.com/<YOUR_USERNAME>/prompt-craft.git
   git push -u origin main
   git remote set-url origin https://github.com/<YOUR_USERNAME>/prompt-craft.git
   ```

---

## Publish via GitHub Pages (No Netlify or Vercel Needed)

This repository includes `.github/workflows/deploy.yml` and `base: './'` in `vite.config.js`.

1. Push your code to the `main` branch on GitHub.
2. In your GitHub repo, open **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. Wait ~1 minute for the **Deploy to GitHub Pages** workflow to finish.
5. Your live link will be:
   ```text
   https://<YOUR_USERNAME>.github.io/prompt-craft/
   ```

> **Note:** GitHub Pages hosts static frontend sites only, so it cannot run Node.js serverless functions or hide a secret `ANTHROPIC_API_KEY`. On GitHub Pages, Prompt Craft automatically runs in **Sample Mode** using the built-in browser fallback.

---

## Deploy on Netlify (For Live Claude API Backend)

1. Push your repo to GitHub.
2. Sign in to [Netlify](https://app.netlify.com/) and click **Add new site → Import an existing project**.
3. Select your `prompt-craft` repo. Netlify automatically reads `netlify.toml` (build: `npm run build`, publish: `dist`, functions: `netlify/functions`).
4. Open **Site configuration → Environment variables** and add:
   - Key: `ANTHROPIC_API_KEY`
   - Value: your Anthropic API key
5. Click **Deploy site** (or trigger a redeploy). Your app will switch from **Sample Mode** to **Live Claude API** automatically.
