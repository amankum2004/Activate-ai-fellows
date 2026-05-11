# PR Description Writer

Paste a git diff, get a structured pull request description back. No GitHub integration, no auth, no setup beyond an API key.

## What it does

Takes a diff (and an optional one-liner about intent) and returns a PR description with four sections:
- **What and why** — the purpose of the change
- **Approach** — how it was implemented
- **What to review** — specific things for reviewers to focus on
- **Gotchas** — edge cases or intentional oddities

## Stack

- Node.js + Express (server)
- Groq API with `llama-3.3-70b-versatile` (LLM)
- Vanilla HTML/CSS/JS (frontend, no build step)

## Running locally

1. Clone the repo
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file:
   ```
   GROQ_API_KEY=your_key_here
   ```
   Get a free key at [console.groq.com](https://console.groq.com)

4. Start the server:
   ```bash
   npm start
   ```

5. Open [http://localhost:3000](http://localhost:3000)

## Deploying

Works out of the box on Railway or Render. Just connect your GitHub repo and set `GROQ_API_KEY` as an environment variable in the dashboard.

## Keyboard shortcut

`Cmd+Enter` / `Ctrl+Enter` to generate without clicking the button.
