# ReturnIQ 🔄

**AI-powered Returns & Refund Resolution Assistant for E-commerce**

> Classifies return intent · Checks order eligibility · Recommends resolution · Drafts customer messages

---

## Problem Statement

E-commerce support teams spend **40–60% of their time** on repetitive return and refund tickets. Customers face inconsistent resolutions and long wait times. ReturnIQ acts as a first-response layer that handles the full resolution workflow conversationally — reducing manual effort and improving consistency.

---

## Live Demo

🔗 **[returniq.vercel.app](https://returniq.vercel.app)** ← add your link here after deploying

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        BROWSER (Frontend)                    │
│                                                             │
│   ┌──────────────┐    ┌─────────────────┐                  │
│   │  Chat UI     │    │ Admin Dashboard  │                  │
│   │  index.html  │    │ dashboard.html   │                  │
│   └──────┬───────┘    └────────┬─────────┘                 │
│          │  chat.js            │  dashboard.js              │
│          │  history.js ────────┘                            │
│          │  (localStorage)                                   │
└──────────┼──────────────────────────────────────────────────┘
           │ POST /api/resolve
           ▼
┌─────────────────────────────────────────────────────────────┐
│                   EXPRESS BACKEND (Node.js)                  │
│                                                             │
│   ┌──────────────────────────────────────────────────────┐  │
│   │  server.js                                           │  │
│   │  • Receives { messages, orderCtx }                   │  │
│   │  • Injects system prompt + order context             │  │
│   │  • Proxies to Groq — API key stays server-side       │  │
│   └─────────────────────┬────────────────────────────────┘  │
└─────────────────────────┼────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│              GROQ API  (Llama 3.3 70B)                      │
│                                                             │
│  Input:  order context + conversation history               │
│  Output: intent class + resolution + ---DRAFT--- message    │
└─────────────────────────────────────────────────────────────┘
```

### Resolution Flow

```
User Message
     │
     ▼
Intent Classification
DAMAGED | WRONG_ITEM | NOT_AS_DESCRIBED | CHANGE_OF_MIND | LOST_IN_TRANSIT
     │
     ▼
Eligibility Check
(digital? → REJECT) (past window + CHANGE_OF_MIND → REJECT) (damaged → always eligible)
     │
     ▼
Resolution Recommendation
FULL_REFUND | REPLACEMENT | STORE_CREDIT | REJECT
     │
     ▼
Draft Generator
Ready-to-send customer message via Llama 3.3
     │
     ▼
Saved to localStorage → visible in sidebar + dashboard
```

---

## Tech Stack

| Layer      | Technology                        |
|------------|-----------------------------------|
| Frontend   | HTML · CSS · Vanilla JavaScript   |
| Backend    | Node.js · Express                 |
| AI / LLM   | Groq API · Llama 3.3 70B          |
| Storage    | localStorage (client-side)        |
| Deployment | Vercel (frontend) · Render (backend) |

---

## Features

- 💬 **Conversational returns flow** — natural language, not forms
- 🧠 **Intent classification** — 6 return reason categories
- ✅ **Order eligibility engine** — checks window, digital flag, category
- 📋 **Draft generator** — ready-to-send customer response
- 📧 **Email export** — opens draft directly in Gmail
- 📋 **Copy to clipboard** — one-click draft copy
- 📜 **Return history sidebar** — all past cases in localStorage
- 📊 **Admin dashboard** — stats, bar charts, case table
- 🌙 **Dark mode** — follows system preference

---

## Quick Start

### 1. Get a free Groq API key
Sign up at [console.groq.com](https://console.groq.com) — no credit card needed.

### 2. Set up the backend
```bash
cd backend
cp .env.example .env
# Edit .env and paste your GROQ_API_KEY
npm install
npm start
# → Running on http://localhost:3001
```

### 3. Open the frontend
```bash
# In a new terminal, from the frontend/ folder:
npx serve .
# → Open http://localhost:3000
```

Or just open `frontend/index.html` directly in your browser (some browsers block localhost fetch — use `npx serve` if you see errors).

---

## Deployment

### Backend → Render (free)
1. Push to GitHub
2. Go to [render.com](https://render.com) → New Web Service → connect repo
3. Set root directory: `backend`
4. Build command: `npm install`
5. Start command: `node server.js`
6. Add environment variable: `GROQ_API_KEY=your_key`
7. Copy the deployed URL (e.g. `https://returniq-api.onrender.com`)

### Frontend → Vercel (free)
1. Open `frontend/chat.js`
2. Replace `API_URL` with your Render backend URL + `/api/resolve`
3. Go to [vercel.com](https://vercel.com) → New Project → import repo
4. Set root directory: `frontend`
5. Deploy — done ✅

---

## Project Structure

```
returniq/
├── backend/
│   ├── server.js        # Express server — Groq proxy
│   ├── package.json
│   └── .env.example
│
└── frontend/
    ├── index.html       # Chat UI
    ├── dashboard.html   # Admin dashboard
    ├── styles.css       # Shared styles (dark mode included)
    ├── data.js          # Order data + shared utils
    ├── history.js       # localStorage history management
    ├── chat.js          # Chat logic + API calls + email export
    └── dashboard.js     # Dashboard stats + charts + table
```

---

## Demo Orders

| Order     | Scenario                                      |
|-----------|-----------------------------------------------|
| ORD-7821  | Standard eligible return (footwear, 30d window) |
| ORD-3304  | Return window expired (apparel, 67 days old)  |
| ORD-9915  | Damaged electronics (eligible regardless)     |
| ORD-0142  | Digital product (non-returnable by policy)    |

---

## License

MIT
