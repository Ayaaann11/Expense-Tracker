import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-loaded Gemini AI client to avoid crashes if API key is not set on start
let aiClient: GoogleGenAI | null = null;
function getAi() {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// AI Companion / Tutor endpoint
app.post("/api/gemini/chat", async (req, res) => {
  try {
    const { message, pythonCode, history } = req.body;
    
    // Check if API key is available
    if (!process.env.GEMINI_API_KEY) {
      return res.status(401).json({
        error: "Missing API Key",
        message: "Please configure your GEMINI_API_KEY in the Secrets panel (Settings > Secrets) to enable AI tutoring."
      });
    }

    const ai = getAi();
    
    // Setup background instructions
    const systemInstruction = 
      "You are an expert Python Developer and teaching assistant. " +
      "The user is working on a beginner-friendly, console-based Expense Tracker program in Python 3. " +
      "CRITICAL CONSTRAINTS for their code:\n" +
      "1. Must use ONLY loops (while/for), conditionals (if/elif/else), lists, and dictionaries/standard types.\n" +
      "2. STRONGLY FORBIDDEN to use user-defined functions (no 'def').\n" +
      "3. STRONGLY FORBIDDEN to use external databases or file handling (no 'open', 'with open', etc.).\n" +
      "4. Can only use standard print, input, and basic python built-in functions (like len, float, append).\n\n" +
      "Provide short, highly encouraging responses explaining basic Python concepts. Highlight how their list of dictionaries " +
      "helps track dynamic records, and how loops control the menu state. Keep your response friendly and clear, explaining " +
      "Python concepts at a beginner level. Do not provide a fully rewritten code with functions unless they explicitly ask, " +
      "and even then, remind them of the rules!";

    // Prepare contents
    const contents = [];
    if (history && history.length > 0) {
      for (const turn of history) {
        contents.push({
          role: turn.role,
          parts: [{ text: turn.text }]
        });
      }
    }
    
    // Add current context
    const currentPrompt = `Here is my current Python code:\n\`\`\`python\n${pythonCode}\n\`\`\`\n\nQuestion/Prompt: ${message}`;
    contents.push({
      role: "user",
      parts: [{ text: currentPrompt }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ error: "Gemini Error", message: error.message || "An error occurred with Gemini." });
  }
});

// Code checker/validator endpoint
app.post("/api/gemini/validate", async (req, res) => {
  try {
    const { pythonCode } = req.body;
    
    if (!process.env.GEMINI_API_KEY) {
      return res.status(401).json({
        error: "Missing API Key",
        message: "AI validation requires GEMINI_API_KEY. However, we've enabled local syntactical constraints check anyway!"
      });
    }

    const ai = getAi();
    const systemInstruction = 
      "You are a strict code quality validator. Analyze the submitted Python code against the following criteria:\n" +
      "1. No user-defined functions ('def' keyword is strictly prohibited).\n" +
      "2. No file handling ('open' function or 'with open' blocks are strictly prohibited).\n" +
      "3. Only use loops, input/output, conditionals, lists, and dicts.\n\n" +
      "Respond in JSON format with status ('success' if completely valid, or 'warning'), " +
      "a clean breakdown of violated rules if any, and constructive, encouraging feedback on how they can reorganize " +
      "their flow under these classic computer science introductory constraints.";

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Validate this Python code:\n\`\`\`python\n${pythonCode}\n\`\`\``,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            status: { type: "STRING", description: "'success' or 'warning'" },
            violations: { 
              type: "ARRAY", 
              items: { type: "STRING" },
              description: "List of rules broken, e.g., 'Found user-defined functions' or 'Found file operations'."
            },
            feedback: { type: "STRING", description: "Enthusiastic and educational feedback of 2-3 sentences." }
          },
          required: ["status", "violations", "feedback"]
        }
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.error("Gemini Validation Error:", error);
    res.status(500).json({ error: "Gemini Validation Error", message: error.message || "An error occurred during validation." });
  }
});

// Vite middleware and static serving setup
async function setupVite() {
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

setupVite();
