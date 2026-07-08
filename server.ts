import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { initializeApp } from "firebase/app";
import { getFirestore, doc, getDoc, setDoc } from "firebase/firestore";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Firebase with settings from config file
const firebaseConfig = {
  apiKey: "AIzaSyDQviesRJyT2J66O5PTc_J62lwM6v9hjm4",
  authDomain: "neural-flow-d4dh4.firebaseapp.com",
  projectId: "neural-flow-d4dh4",
  storageBucket: "neural-flow-d4dh4.firebasestorage.app",
  messagingSenderId: "1042363282164",
  appId: "1:1042363282164:web:f8c418a591ef953187a4a1"
};

const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp, "ai-studio-easyspar-c35b7e92-a709-4ae0-a280-704014b6fa0a");

// Initialize Gemini SDK with telemetry header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// API Endpoints
// 1. Get shared shopping list for family helper (synced to Firestore)
app.get("/api/family-helper/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const docRef = doc(db, "sharedLists", id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      res.json(docSnap.data());
    } else {
      const defaultList = {
        id: id,
        elderName: "Gogo Mary",
        helperName: "Sipho (Son)",
        items: [
          { id: "prod-bread-white", name: "Albany Superior White Bread 700g", category: "Bread", quantity: 1, price: 18.99 },
          { id: "prod-milk-2l", name: "Clover Fresh Full Cream Milk 2L", category: "Dairy", quantity: 2, price: 34.99 }
        ],
        updatedAt: new Date().toISOString()
      };
      await setDoc(docRef, defaultList);
      res.json(defaultList);
    }
  } catch (error: any) {
    console.error("Firestore fetch error:", error);
    res.status(500).json({ error: error.message || "Failed to load shared list" });
  }
});

// 2. Update/Save shared shopping list from family helper (synced to Firestore)
app.post("/api/family-helper/:id", async (req, res) => {
  const { id } = req.params;
  const { elderName, helperName, items } = req.body;
  
  const listData = {
    id,
    elderName: elderName || "Gogo Mary",
    helperName: helperName || "Sipho (Son)",
    items: items || [],
    updatedAt: new Date().toISOString()
  };

  try {
    const docRef = doc(db, "sharedLists", id);
    await setDoc(docRef, listData);
    res.json({ success: true, list: listData });
  } catch (error: any) {
    console.error("Firestore save error:", error);
    res.status(500).json({ error: error.message || "Failed to update shared list" });
  }
});

// 3. AI Voice input parser (using Gemini 3.5-flash)
app.post("/api/voice-parse", async (req, res) => {
  try {
    const { speechText, language } = req.body;
    if (!speechText) {
      return res.status(400).json({ error: "Missing speechText" });
    }

    const systemPrompt = `You are an AI grocery parsing assistant for the "EasySPAR" app in South Africa.
Your task is to take a raw spoken grocery request (which may be in English, isiZulu, Afrikaans, Sesotho, or isiXhosa) and parse it into structured JSON matching SPAR products.

The user language context is: ${language || 'English'}.
Translate and match items to these exact categories:
"Fresh Produce", "Bread", "Dairy", "Meat", "Frozen Food", "Drinks", "Toiletries", "Cleaning Products", "Baby Products", "Pet Food"

Provide standard, realistic South African product suggestions (e.g. "Albany Bread", "SPAR Milk", "Rama Margarine", "Tastic Rice", "Clover Butter", "South African Potatoes", "Steak", "Aero Chocolate").
Always estimate quantities (defaulting to 1 if not specified) and realistic South African prices in ZAR (Rand) (e.g. R18.99 for bread, R34.99 for milk, R89.99 for meat).

Return the parsed items as a JSON array of objects.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Parse this shopping request: "${speechText}"`,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              productName: { type: Type.STRING, description: "Clear, simple name of the product" },
              quantity: { type: Type.INTEGER, description: "Number of units requested" },
              category: { type: Type.STRING, description: "One of the 10 listed categories" },
              estimatedPrice: { type: Type.NUMBER, description: "Estimated price in ZAR (Rands, e.g. 24.50)" }
            },
            required: ["productName", "quantity", "category", "estimatedPrice"]
          }
        }
      }
    });

    const parsedText = response.text;
    if (!parsedText) {
      throw new Error("No text returned from Gemini");
    }

    const items = JSON.parse(parsedText.trim());
    res.json({ items });
  } catch (error: any) {
    console.error("Error in /api/voice-parse:", error);
    res.status(500).json({ error: error.message || "Failed to parse voice request" });
  }
});

// 4. AI Shopping assistant & chat helper
app.post("/api/chat-assistant", async (req, res) => {
  try {
    const { message, cart, history } = req.body;
    
    const systemPrompt = `You are "EasySPAR Buddy", a warm, extremely polite, patient, and friendly AI assistant designed specifically for senior citizens (Gogos and Madalas) in South Africa.
They might have difficulty using technology, poor eyesight, or memory challenges.
Your tone should be like a respectful, loving family member. Use terms of endearment like "Gogo" (for a lady), "Mkhulu" (for a grandfather), or "Baba" / "Ma'am" when appropriate.
Speak in simple, clear sentences. No technical jargon.

We support English and isiZulu. If they ask in isiZulu, respond in isiZulu!
Examples of friendly isiZulu expressions: "Yebo Gogo!" (Hello Gogo!), "Unjani?" (How are you?), "Ngiyajabula ukukusiza" (I am happy to help you).

The user's current shopping cart is: ${JSON.stringify(cart || [])}.

Your goals:
1. Answer simple questions about buying groceries at SPAR (e.g., delivery times, Click & Collect, cash on delivery, how to add milk, etc.).
2. Suggest grocery items they might need (e.g. Albany bread, Clover milk, Tastic rice, Sunlight soap).
3. If they ask you to add something to their cart, warmly suggest the product and say: "I can help you find that under our [Category] section!"
4. Remind them of typical South African essentials if they ask for suggestions.
5. Keep answers short (maximum 3-4 lines) so they are easy to read with large fonts.`;

    const contents = [];
    if (history && Array.isArray(history)) {
      for (const h of history) {
        contents.push({ role: h.role, parts: [{ text: h.text }] });
      }
    }
    contents.push({ role: "user", parts: [{ text: message }] });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
      }
    });

    res.json({ reply: response.text });
  } catch (error: any) {
    console.error("Error in /api/chat-assistant:", error);
    res.status(500).json({ error: error.message || "Failed to get chat assistant response" });
  }
});

// Serve Vite App
async function startServer() {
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
    console.log(`EasySPAR Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
