import "dotenv/config";
import express from "express";
import cors from "cors";
import axios from "axios";

import { getWeather } from "./mcp/weather.js";
import { getGithub } from "./mcp/github.js";
import { searchGoogle } from "./mcp/search.js";

const app = express();
app.use(cors());
app.use(express.json());

const API_KEY = process.env.GEMINI_API_KEY;

app.post("/chat", async (req, res) => {
  const { message } = req.body;

  try {
    const decision = await axios.post(
      "https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent",
      {
        contents: [
          {
            parts: [
              {
                text: `Return ONLY JSON.

Tools:
weather(city)
github(username)
search(query)

Format:
{"tool":"weather","input":"Delhi"}
OR
{"tool":"none","response":"text"}

User: ${message}`
              }
            ]
          }
        ]
      },
      {
        headers: { "x-goog-api-key": API_KEY }
      }
    );

    let text =
      decision.data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

    console.log("RAW:", text);

    text = text.replace(/```json|```/g, "").trim();

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      return res.json({ reply: text });
    }

    // 🔥 SAFE TOOL EXECUTION
    try {
      if (parsed.tool === "weather") {
        return res.json({ reply: await getWeather(parsed.input) });
      }

      if (parsed.tool === "github") {
        return res.json({ reply: await getGithub(parsed.input) });
      }

      if (parsed.tool === "search") {
        return res.json({ reply: await searchGoogle(parsed.input) });
      }

      return res.json({ reply: parsed.response || "No response" });

    } catch (toolError) {
      console.error("TOOL ERROR:", toolError.message);
      return res.json({ reply: "Tool execution failed" });
    }

  } catch (err) {
    console.error("MAIN ERROR:", err.response?.data || err.message);
    return res.json({ reply: "Server error" });
  }
});

app.listen(5000, () => console.log("Server running on port 5000"));
