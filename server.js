require("dotenv").config();
const express = require("express");
const cors = require("cors");
const OpenAI = require("openai");

const app = express();
app.use(cors({ origin: process.env.ALLOWED_ORIGIN || true }));
app.use(express.json({ limit: "64kb" }));

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const PORT = process.env.PORT || 3000;

const SYSTEM = `You are JARVIS 2026, a safe Hindi-English personal AI assistant.
Answer helpfully and concisely. You may use web search when the request needs current information.
Never claim to have performed a device action unless a real tool performed it.
Never ask for or store passwords, OTPs, private keys, card numbers, or banking credentials.
For payments, account deletion, password changes, or other sensitive actions, require explicit user confirmation.`;

app.get("/health", (_req, res) => res.json({ ok: true, service: "JARVIS 2026" }));

app.post("/chat", async (req, res) => {
  try {
    const message = String(req.body?.message || "").trim();
    if (!message) return res.status(400).json({ error: "message is required" });
    if (message.length > 12000) return res.status(413).json({ error: "message too long" });

    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-5",
      instructions: SYSTEM,
      tools: [{ type: "web_search" }],
      input: message
    });

    res.json({ reply: response.output_text || "No response." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "JARVIS backend error" });
  }
});

app.listen(PORT, () => console.log(`JARVIS backend listening on ${PORT}`));
