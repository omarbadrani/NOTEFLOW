import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

// Lazy-initialize Gemini API to prevent crashing on boot if key is missing
let aiClient: GoogleGenAI | null = null;
function getAi(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Global spellcheck endpoint powered by Gemini API
  app.post("/api/gemini/spellcheck", async (req, res) => {
    try {
      const { content } = req.body;
      if (typeof content !== "string") {
        res.status(400).json({ error: "Content must be a string." });
        return;
      }

      if (!content.trim()) {
        res.json({ correctedHtml: content, corrections: [] });
        return;
      }

      const ai = getAi();
      const promptMessage = `Review and correct the spelling, grammar, punctuation and spacing errors in the following HTML content, particularly focusing on French grammar rules (accords, orthographe, conjugaison).
      
      CRITICAL:
      1. Keep all HTML tags (such as <p>, <h1>, <h2>, <h3>, <strong>, <em>, <ul>, <ol>, <li>, <code>, <br>) fully intact! Do not rewrite tag names, strip properties, or discard brackets.
      2. Do NOT remove empty lines or blocks containing only <br> (e.g., <p><br></p> or <div><br></div>). Keep them exactly as they are.
      3. Make spelling corrects ONLY on the visible text node children.
      4. Provide the result in the requested JSON structure.
      
      HTML Content to proofread:
      ${content}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: promptMessage,
        config: {
          systemInstruction: "You are an expert French proofreader, grammarian and copyeditor. Your job is to correct spelling, grammar, typos and typography errors in rich HTML notes. You return a structured JSON response of spelling/grammar suggestions and the final polished HTML, maintaining other aspects completely intact.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              correctedHtml: {
                type: Type.STRING,
                description: "The complete HTML note content with spelling and grammar corrections applied. Preserve all tag layout, empty lines (<p><br></p>), and formatting tags."
              },
              corrections: {
                type: Type.ARRAY,
                description: "The specific list of errors corrected in the content. Return an empty array if the text contains no errors.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    original: {
                      type: Type.STRING,
                      description: "The typo or grammatical mistake word/phrase as it appeared originally."
                    },
                    corrected: {
                      type: Type.STRING,
                      description: "The corrected text replacing the error."
                    },
                    explanation: {
                      type: Type.STRING,
                      description: "A very brief explanation in French of why this correction was made (e.g. 'Accord du pluriel', 'Faute d'orthographe', 'Accents manquants')."
                    }
                  },
                  required: ["original", "corrected", "explanation"]
                }
              }
            },
            required: ["correctedHtml", "corrections"]
          }
        }
      });

      const parsedResponse = JSON.parse(response.text || "{}");
      res.json(parsedResponse);
    } catch (error: any) {
      console.error("Gemini spellcheck error:", error);
      res.status(500).json({ 
        error: "Impossible d'analyser le texte avec le correcteur d'orthographe.",
        details: error.message 
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Error starting express-vite server:", err);
});
