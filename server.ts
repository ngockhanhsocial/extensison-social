import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

app.use(express.json());

// In-memory db for demo purposes
const blockedSites = [
  { id: "1", url: "poki.com", reason: "Game site detected", timestamp: new Date().toISOString(), aiDetected: true },
  { id: "2", url: "y8.com", reason: "Game site detected", timestamp: new Date().toISOString(), aiDetected: true },
];

// API Routes
app.get("/api/blocked-sites", (req, res) => {
  res.json(blockedSites);
});

app.post("/api/block", (req, res) => {
  const { url, reason } = req.body;
  const newRef = {
    id: Math.random().toString(36).substr(2, 9),
    url,
    reason: reason || "Manual block",
    timestamp: new Date().toISOString(),
    aiDetected: false
  };
  blockedSites.unshift(newRef);
  res.json(newRef);
});

app.post("/api/analyze", async (req, res) => {
  const { url } = req.body;
  
  if (!url) {
    return res.status(400).json({ error: "URL is required" });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Phân tích xem trang web này có phải là trang web chơi game không: ${url}. 
      Trả về kết quả dưới dạng JSON với cấu trúc: { "isGame": boolean, "confidence": number, "explanation": string }.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isGame: { type: Type.BOOLEAN },
            confidence: { type: Type.NUMBER },
            explanation: { type: Type.STRING }
          },
          required: ["isGame", "confidence", "explanation"]
        }
      }
    });

    const result = JSON.parse(response.text);
    res.json(result);
  } catch (error) {
    console.error("Gemini Error:", error);
    res.status(500).json({ error: "Failed to analyze website" });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
