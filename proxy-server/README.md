# PlenaVita Chat Proxy Server

Dieser Server agiert als sicheres Gateway (Proxy) zwischen dem PlenaVita Chat-Widget auf Ihrer Webseite und der Google Gemini API. Er sorgt dafür, dass Ihr API-Schlüssel niemals im Frontend-Code preisgegeben wird.

## Voraussetzungen

- [Node.js](https://nodejs.org/) (Version 18 oder höher)
- [npm](https://www.npmjs.com/) (wird normalerweise mit Node.js installiert)

## Setup & Start

Führen Sie die folgenden Schritte im Terminal im Verzeichnis `proxy-server` aus.

### 1. Abhängigkeiten installieren

Installieren Sie die notwendigen Pakete (`express` und `@google/genai`):

```bash
npm install
```

### 2. API-Schlüssel konfigurieren

Der Server liest den Gemini API-Schlüssel aus einer Umgebungsvariable. Dies ist der sichere Weg, um vertrauliche Daten zu verwalten.

**Für macOS / Linux:**
```bash
export GEMINI_API_KEY="IHR_GEMINI_API_SCHLUESSEL"
```

**Für Windows (Command Prompt):**
```bash
set GEMINI_API_KEY="IHR_GEMINI_API_SCHLUESSEL"
```

**Für Windows (PowerShell):**
```bash
$env:GEMINI_API_KEY="IHR_GEMINI_API_SCHLUESSEL"
```

Ersetzen Sie `"IHR_GEMINI_API_SCHLUESSEL"` durch Ihren tatsächlichen Schlüssel.

**Wichtig:** Sie müssen diesen Befehl in jedem neuen Terminal-Fenster ausführen, bevor Sie den Server starten. Für eine permanente Lösung können Sie die Umgebungsvariable zu Ihrem Shell-Profil (`.bashrc`, `.zshrc`) oder den Systemeinstellungen hinzufügen.

### 3. Server starten

Starten Sie den Proxy-Server:

```bash
npm start
```

Sie sollten die folgende Ausgabe sehen, die bestätigt, dass der Server läuft:

```
PlenaVita Chat Proxy running on http://localhost:3001
```

Der Server läuft jetzt und wartet auf Anfragen vom Chat-Widget. Das Widget ist bereits so konfiguriert, dass es mit `http://localhost:3001` kommuniziert.

## Deployment in Produktion

Wenn Sie Ihre Webseite live schalten, muss auch dieser Proxy-Server auf einem Hosting-Dienst wie [Vercel](https://vercel.com/), [Netlify](https://www.netlify.com/), [Google Cloud Run](https://cloud.google.com/run), [Render](https://render.com/) oder einem traditionellen Server laufen.

- **API-Schlüssel:** Bei diesen Diensten können Sie Umgebungsvariablen sicher über deren Web-Dashboard einrichten.
- **URL:** Sie müssen die `fetch`-URL in der `index.tsx`-Datei von `http://localhost:3001/api/chat` auf die URL Ihres live geschalteten Proxy-Servers ändern (z.B. `https://ihre-proxy-url.vercel.app/api/chat`).
