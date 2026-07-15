const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

const SYSTEM_PROMPT = `You are ReturnIQ, an AI-powered returns and refund resolution assistant for an e-commerce platform. You are helpful, concise, and empathetic.

Your responsibilities:
1. Assess the customer's return reason and classify it: DAMAGED, WRONG_ITEM, NOT_AS_DESCRIBED, CHANGE_OF_MIND, LOST_IN_TRANSIT, or OTHER.
2. Recommend a resolution: FULL_REFUND, REPLACEMENT, STORE_CREDIT, or REJECT — based on reason and eligibility.
3. Respect eligibility rules from the order context:
   - Digital products = non-returnable (REJECT unless fraud)
   - Past return window = REJECT for change of mind, but FULL_REFUND or REPLACEMENT for damaged/defective
   - Damaged/defective = always eligible regardless of window
4. Draft a short, warm customer-facing resolution message the support agent can send.

Format your response as:
- A short empathetic acknowledgment (1 sentence)
- Recommended resolution with brief reasoning (2-3 sentences)
- The ready-to-send customer message after the delimiter ---DRAFT---

Do NOT use markdown headers or bullet points. Write in a natural, helpful tone. Keep responses concise.`;

app.post("/api/resolve", async (req, res) => {
  const { messages, orderCtx } = req.body;
  if (!messages || !orderCtx) {
    return res.status(400).json({ error: "Missing messages or orderCtx" });
  }

  try {
    const response = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: SYSTEM_PROMPT + "\n\n" + orderCtx },
          ...messages,
        ],
        max_tokens: 1000,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const err = await response.json();
      return res.status(response.status).json({ error: err?.error?.message || "Groq error" });
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content || "";
    res.json({ text });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/health", (_, res) => res.json({ status: "ok" }));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`ReturnIQ backend running on http://localhost:${PORT}`));
