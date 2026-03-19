import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs";
import "dotenv/config";

async function startServer() {
  const app = express();
  const PORT = 3000;
  const KEYS_FILE = path.join(process.cwd(), '.api-keys.json');

  app.use(express.json());

  // Load keys from file if it exists
  let chatbotApiKey = "";
  let imageGenApiKey = "";
  if (fs.existsSync(KEYS_FILE)) {
    try {
      const keys = JSON.parse(fs.readFileSync(KEYS_FILE, 'utf-8'));
      chatbotApiKey = (keys.chatbotApiKey && keys.chatbotApiKey !== "********") ? keys.chatbotApiKey : "";
      imageGenApiKey = (keys.imageGenApiKey && keys.imageGenApiKey !== "********") ? keys.imageGenApiKey : "";
    } catch (e) {
      console.error("Failed to parse .api-keys.json", e);
    }
  }

  // Helper to get effective key
  const getChatbotKey = () => chatbotApiKey || process.env.GEMINI_API_KEY || "";
  const getImageGenKey = () => imageGenApiKey || process.env.GEMINI_API_KEY || "";

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.post("/api/keys", (req, res) => {
    const { chatbotKey, imageGenKey } = req.body;
    if (chatbotKey && chatbotKey !== "********") chatbotApiKey = chatbotKey;
    if (imageGenKey && imageGenKey !== "********") imageGenApiKey = imageGenKey;
    
    // Persist keys to file
    fs.writeFileSync(KEYS_FILE, JSON.stringify({ 
      chatbotApiKey: chatbotApiKey || "", 
      imageGenApiKey: imageGenApiKey || "" 
    }));
    
    res.json({ status: "keys updated" });
  });

  app.get("/api/keys", (req, res) => {
    res.json({ 
      chatbotKey: chatbotApiKey ? "********" : (process.env.GEMINI_API_KEY ? "System Key" : ""), 
      imageGenKey: imageGenApiKey ? "********" : (process.env.GEMINI_API_KEY ? "System Key" : "") 
    });
  });

  // Vite middleware for development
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
