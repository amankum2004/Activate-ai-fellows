import "dotenv/config";
import express from "express";
import Groq from "groq-sdk";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

app.use(express.json({ limit: "500kb" }));
app.use(express.static(__dirname));

app.post("/generate", async (req, res) => {
  const { diff, intent } = req.body;

  if (!diff || diff.trim().length === 0) {
    return res.status(400).json({ error: "No diff provided" });
  }

  const intentLine = intent?.trim()
    ? `The author described their intent as: "${intent.trim()}"\n\n`
    : "";

  const prompt = `You are a senior engineer helping write a pull request description. Your job is to write a description that helps reviewers understand the change quickly — not just what changed, but why, and what to look at.

${intentLine}Here is the diff:

\`\`\`diff
${diff.slice(0, 12000)}
\`\`\`

Write a PR description in this exact format (use these exact markdown headers):

## What and why
One to three sentences. What does this change do, and why does it exist? If the intent was provided, use it. Otherwise infer from the diff.

## Approach
Two to four sentences. How was it implemented? Mention any non-obvious decisions or tradeoffs.

## What to review
A short bulleted list (2–4 items) of the most important things a reviewer should look at. Be specific — name files or functions if relevant.

## Gotchas
Any edge cases, known limitations, or things that might look weird but are intentional. If there are none, write "None."

Be direct and specific. Avoid filler phrases like "This PR" or "This change". Don't summarize every file — focus on what matters.`;

  try {
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    const stream = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [{ role: "user", content: prompt }],
      stream: true,
      max_tokens: 1024,
    });

    for await (const chunk of stream) {
      const text = chunk.choices[0]?.delta?.content;
      if (text) {
        res.write(`data: ${JSON.stringify({ text })}\n\n`);
      }
    }

    res.write("data: [DONE]\n\n");
    res.end();
  } catch (err) {
    console.error(err);
    if (!res.headersSent) {
      res.status(500).json({ error: err.message || "Generation failed" });
    } else {
      res.write(`data: ${JSON.stringify({ error: "Generation failed" })}\n\n`);
      res.end();
    }
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Running on http://localhost:${PORT}`));
