# ScamGuard — AI Scam & Phishing Detection Platform

![React](https://img.shields.io/badge/Frontend-React%2018%20%2B%20Vite-6366f1?style=flat-square&logo=react&logoColor=white)
![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white)
![Gemini](https://img.shields.io/badge/AI-Google%20Gemini%202.5%20Flash-8b5cf6?style=flat-square&logo=google&logoColor=white)
![SQLite](https://img.shields.io/badge/Database-SQLite-3b82f6?style=flat-square&logo=sqlite&logoColor=white)
![Responsive](https://img.shields.io/badge/Design-Mobile%20Friendly-10b981?style=flat-square)

**ScamGuard** is a modern, full-stack, responsive web application that helps users identify suspicious SMS/WhatsApp/email messages and phishing URLs before they fall victim to online fraud.

It combines a sleek **React.js** dark blue and purple cybersecurity dashboard with a **Python FastAPI** backend, **Google Gemini AI** structured threat analysis (with automatic offline rule-based fallback), and persistent **SQLite** scan history.

---

## Features

- **Modern Security Dashboard** — Displays total scans, high-risk threats, safe results, average risk score, risk breakdown bars, and recent scan activity.
- **AI-Powered Message Scanner** — Analyze suspicious **SMS, WhatsApp, Email, or other** messages using **Google Gemini AI** (`gemini-2.5-flash`) with simple-English explanations of warning signs and safety recommendations.
- **Safe Offline URL Scanner** — Inspects URLs strictly using **offline pattern checks** (never visits or fetches suspicious links). Detects unencrypted HTTP, raw IPv4/IPv6 hosts, high-risk TLDs, URL shorteners, brand impersonation/typosquatting, `@`-symbol spoofing, phishing keywords, excessive subdomains/hyphens, URL encoding, and non-standard ports.
- **Animated 0–100 Risk Score Gauge** — Color-coded circular SVG meter categorizing every scan into **`Low` (0–34)**, **`Medium` (35–69)**, or **`High` (70–100)** risk.
- **Detailed Scam Explanations** — Breaks down every detected warning sign with severity badges (`High Impact`, `Medium`, `Low`, `Clear`), plain-English descriptions, and exact matched phrases/hosts.
- **Actionable Safety Tips** — Contextual recommendations after every scan plus a dedicated, category-filterable Safety Tips guide (`Phishing Links`, `OTP & Banking`, `Job & Prize Scams`, `Account Safety`) with emergency guidance.
- **Persistent Scan History (SQLite)** — Automatically saves scans with search, type filter (`Message`/`URL`), risk-level filter (`Low`/`Medium`/`High`), detail inspection modal, single delete, and Clear All.
- **Graceful Fallback & Error Handling** — If `GEMINI_API_KEY` is missing, rate-limited, or temporarily unavailable, ScamGuard safely falls back to offline rule-based detection with a clear notice banner and never crashes or leaks API keys.
- **Mobile-Friendly Responsive Design** — Desktop sidebar automatically collapses into a clean mobile header and slide-in drawer menu for phones and tablets.
- **Secure Secret Handling** — Gemini API key stays strictly inside `backend/.env` and is never exposed to frontend code.

---

## Technologies Used

| Layer | Technologies |
| --- | --- |
| **Frontend** | React.js 18, Vite 6, HTML5, CSS3 (Custom Variables & Glassmorphic Dark Theme), Lucide React Icons |
| **Backend** | Python 3.10+, FastAPI, Uvicorn, Pydantic v2, `python-dotenv` |
| **AI Integration** | Google Gemini API (`google-genai` SDK, `gemini-2.5-flash`) with structured JSON output |
| **Database** | SQLite (`sqlite3`, built into Python — auto-created & auto-migrated) |
| **Tooling** | `uv` / `venv`, npm, Vite Dev & Preview Proxy, Git |

---

## Project Structure

```text
ScamGuard/
├── index.html                  # HTML entry point
├── package.json                # Frontend dependencies & scripts
├── vite.config.js              # Vite config & /api proxy to FastAPI
├── start.sh                    # One-command launcher (backend + frontend)
├── .gitignore                  # Root secret/dependency ignore rules
├── screenshots/                # (Add your app screenshots here)
├── backend/
│   ├── .env.example            # Template for GEMINI_API_KEY (safe to commit)
│   ├── .gitignore              # Backend ignore rules
│   ├── requirements.txt        # Python dependencies
│   ├── main.py                 # FastAPI app, CORS, error handlers & routes
│   ├── models.py               # Pydantic request & response schemas
│   ├── gemini_service.py       # Google Gemini structured JSON analyzer
│   ├── analyzer.py             # Offline message & safe URL pattern engine
│   └── database.py             # SQLite setup, migration & CRUD helpers
└── src/
    ├── main.jsx                # React root mount
    ├── App.jsx                 # Navigation, API health check & detail modal
    ├── index.css               # Dark blue & purple theme variables
    ├── App.css                 # Layout, cards, gauge & responsive styles
    ├── api/scamguardApi.js     # Fetch wrapper calling FastAPI backend
    ├── data/sampleData.js      # Sample test messages, URLs & safety tips
    ├── utils/
    │   ├── scamAnalyzer.js     # Shared risk-score color/label helper
    │   └── storage.js          # Timestamp formatting utility
    └── components/
        ├── Sidebar.jsx         # Desktop sidebar, mobile drawer & live API badge
        ├── Dashboard.jsx       # Stats overview, risk breakdown & recent scans
        ├── MessageScanner.jsx  # SMS/WhatsApp/Email AI scanner UI
        ├── UrlScanner.jsx      # Safe URL scanner UI
        ├── RiskGauge.jsx       # Animated 0–100 circular risk score meter
        ├── ScanResult.jsx      # Structured report, reasons & safety tips
        ├── SafetyTips.jsx      # Filterable cybersecurity tips page
        └── ScanHistory.jsx     # Searchable, filterable SQLite history page
```

---

## Installation Instructions

### Prerequisites

- **Node.js** `18+` (includes `npm`)
- **Python** `3.10+` (`venv` + `pip` or [`uv`](https://docs.astral.sh/uv/))
- **Google Gemini API Key** *(optional — free tier from [Google AI Studio](https://aistudio.google.com/apikey); offline fallback works without a key)*

### 1. Clone the Repository

```bash
git clone https://github.com/<your-username>/ScamGuard.git
cd ScamGuard
```

### 2. Install Frontend Dependencies

```bash
npm install
```

### 3. Set Up the Python Backend

**Using standard `venv` + `pip`:**

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate        # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

**Or using `uv` (faster):**

```bash
cd backend
uv venv .venv
uv pip install --python .venv/bin/python -r requirements.txt
```

### 4. Configure Environment Variables (Backend Only)

Copy the example file inside `backend/`:

```bash
cp .env.example .env
```

Open `backend/.env` and paste your real Gemini API key:

```env
GEMINI_API_KEY=your_real_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
```

> **Security Note:** Never commit `backend/.env` or place your API key inside any React (`src/`) file. It is already ignored in `.gitignore`.

Return to the project root:

```bash
cd ..
```

---

## How to Run Frontend and Backend

### Option A — One Command (Linux/macOS)

```bash
chmod +x start.sh
./start.sh
```

This launches **both** FastAPI (`http://localhost:8000`) and React (`http://localhost:5173`). Press **`Ctrl + C`** to stop both cleanly.

### Option B — Two Separate Terminals (All OS)

**Terminal 1 — Start the FastAPI Backend**

```bash
cd backend
source .venv/bin/activate        # On Windows: .venv\Scripts\activate
uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

**Terminal 2 — Start the React Frontend**

```bash
npm run dev
```

### Access the App

- **Web App:** `http://localhost:5173`
- **Backend API:** `http://localhost:8000`
- **Interactive Swagger Docs:** `http://localhost:8000/docs`

Check the bottom-left sidebar badge:
- **`Gemini AI + API Online`** — Gemini key detected and active.
- **`API Online (Fallback AI)`** — Connected to FastAPI + SQLite using offline rule-based analysis.

---

## API Overview

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Backend, SQLite & Gemini config status (never returns API key) |
| `GET` | `/api/stats` | Total scans, High/Medium/Low counts & average risk score |
| `POST` | `/api/analyze/message` | Analyze SMS/WhatsApp/Email via Gemini AI (with fallback) & save to SQLite |
| `POST` | `/api/analyze/url` | Safely analyze URL patterns offline & save to SQLite |
| `GET` | `/api/history` | List saved scans (supports `scan_type`, `risk_level`, `search`) |
| `GET` | `/api/history/{scan_id}` | Fetch a single saved scan report |
| `DELETE` | `/api/history/{scan_id}` | Delete a single scan from SQLite |
| `DELETE` | `/api/history` | Clear all saved scan history |

---

## Screenshots

> Add your screenshots inside a `screenshots/` folder and replace or keep the links below once captured from the running app (ensure no API keys or private messages appear in screenshots!).

### Dashboard Overview
![ScamGuard Dashboard](screenshots/dashboard.png)

### Message Scanner (AI Risk Analysis & 0–100 Gauge)
![Message Scanner](screenshots/message-scanner.png)

### URL Scanner & Scam Explanation
![URL Scanner](screenshots/url-scanner.png)

### Mobile Responsive View
![Mobile View](screenshots/mobile-view.png)

---

## Future Improvements

- **User Authentication & Multi-User History** — Separate scan history per account using JWT authentication and PostgreSQL.
- **ML/NLP Scam Classifier** — Train a lightweight `scikit-learn` / transformer model on labeled SMS spam & phishing datasets for faster offline accuracy.
- **Threat Intelligence Feeds** — Integrate safe reputation APIs (e.g., Google Safe Browsing or VirusTotal) for deeper URL verification.
- **Multi-Language Support** — Detect scams in regional languages (Hindi, Tamil, Telugu, Spanish, etc.) and return explanations in the user's preferred language.
- **Browser Extension & WhatsApp Bot** — Scan suspicious links and forwarded messages directly where users receive them.
- **Export Reports & Analytics** — Download PDF/CSV threat reports and add time-series trend charts.
- **Automated CI Tests & Deployment** — Add `pytest` + Vitest tests, GitHub Actions workflows, and Docker Compose deployment.

---

## Disclaimer

ScamGuard is built for **educational and awareness purposes**. No automated tool guarantees 100% detection of every scam. Always verify urgent financial, banking, or personal requests directly through official apps, websites, or customer-care numbers.

## License

This project is open source and available under the [MIT License](https://opensource.org/licenses/MIT).
