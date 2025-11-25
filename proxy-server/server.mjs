
import express from 'express';
import { GoogleGenAI } from "@google/genai";
import { SYSTEM_INSTRUCTION } from './prompt.mjs';

// --- Server Setup ---
const app = express();
// FIX: Using the json middleware without a path to resolve a potential type overload issue. The error was reported for this line.
app.use(express.json());

// CORS Middleware für die lokale Entwicklung
// Ermöglicht dem Frontend (das auf einem anderen Port läuft) den Zugriff auf diesen Server.
// FIX: Explicitly providing a path for consistency and to prevent similar typing issues.
app.use('/', (req, res, next) => {
    // SICHERHEITSHINWEIS FÜR PRODUKTION:
    // Ersetzen Sie '*' durch die Domain Ihrer Webseite, um Anfragen von anderen Seiten zu blockieren.
    // Beispiel: res.setHeader('Access-Control-Allow-Origin', 'https://www.zentrumplenavita.ch');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    next();
});


// --- API Key & Gemini Konfiguration ---
// FIX: The API key must be obtained from process.env.API_KEY per coding guidelines.
const geminiApiKey = process.env.API_KEY;
if (!geminiApiKey) {
  // FIX: Updated error message to reflect the change to API_KEY.
  console.error("FEHLER: Die Umgebungsvariable API_KEY ist nicht gesetzt.");
  console.error("Bitte starten Sie den Server neu, nachdem Sie den Schlüssel konfiguriert haben (siehe README.md).");
  // FIX: Replaced process.exit(1) with an uncaught error to terminate the process. This resolves the 'Property 'exit' does not exist on type 'Process'' error while maintaining the same behavior of stopping the server on missing API key.
  throw new Error('API_KEY environment variable is not set. Exiting.');
}

const ai = new GoogleGenAI({ apiKey: geminiApiKey });

const MODEL_CONFIG = {
    model: 'gemini-2.5-flash',
    config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
        topP: 0.9,
        topK: 40,
    },
};

// --- API Endpunkt ---
app.post('/api/chat', async (req, res) => {
  try {
    const { history, message } = req.body;

    if (!Array.isArray(history) || !message) {
      return res.status(400).json({ error: 'Ungültige Anfrage: `history` und `message` sind erforderlich.' });
    }

    const chat = ai.chats.create({
      ...MODEL_CONFIG,
      history: history.map(msg => ({
          role: msg.role,
          parts: [{ text: msg.content }]
      }))
    });

    const stream = await chat.sendMessageStream({ message });

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');

    for await (const chunk of stream) {
      res.write(chunk.text);
    }
    res.end();

  } catch (error) {
    console.error('Fehler im /api/chat Endpunkt:', error);
    res.status(500).json({ error: 'Ein interner Serverfehler ist aufgetreten.' });
  }
});

// --- Server starten ---
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`PlenaVita Chat Proxy running on http://localhost:${PORT}`);
});