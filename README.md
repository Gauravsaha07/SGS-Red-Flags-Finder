# 🛡️ DocuSaathi — Indian Legal Document Red-Flag Analyzer

> Upload your **rent agreement**, **offer letter**, or **legal/bank notice** and get a plain Hinglish / Hindi / English explanation, highlighted red flags, key terms in a table, and a ready-to-send counter-draft, in seconds and at zero cost.

![Status](https://img.shields.io/badge/status-ready-blue)
![Stack](https://img.shields.io/badge/stack-React%20%7C%20Node%20%7C%20MongoDB%20%7C%20Gemini-1d4ed8)
![License](https://img.shields.io/badge/license-ISC-green)

---

## 📌 The Problem

Students, bachelors, and freshers in India regularly sign 10–15 page documents full of English legal jargon without reading them:

- A **rent agreement** with a hidden lock-in, unfair deduction rules, or no deposit refund timeline.
- An **offer letter** with a heavy service bond, vague salary deductions, or a long notice period.
- A **legal or bank notice** with a deadline they don't understand and consequences they can't judge.

The result: lost security deposits, trapped notice periods, and missed deadlines.

## 💡 The Solution

DocuSaathi reads the document for you, explains it in simple language, flags one-sided clauses with the **original clause text** beside every flag, and helps you respond politely and confidently.

> ⚠️ **DocuSaathi is an awareness tool, not legal advice.** Always verify important decisions with a qualified lawyer.

---

## ✨ Features

The app has **three dedicated pages**, all powered by one shared analysis engine.

### 🏠 1. Rent Agreement Analyzer (`/rent`)
- Simple-language summary of the whole agreement
- Red flags with severity (High / Medium / Low) and the original clause
- **Key terms table:** rent, security deposit, lock-in period, notice period, maintenance, rent escalation, deduction rules
- **Missing clauses checker:** deposit refund timeline, repair responsibility, police verification, etc.
- **Deposit risk score** (0–100)
- **Counter-draft generator** for the landlord (email / WhatsApp, selectable tone)

### 💼 2. Offer Letter Analyzer (`/offer`)
- Summary of the offer in plain language
- Red flags: service bonds, hidden deductions, unfair probation or notice terms
- **Key terms table:** CTC breakup, in-hand salary, probation, bond amount, notice period, joining conditions
- **Counter-draft generator** for HR (negotiation email / WhatsApp)

### 📨 3. Legal / Bank Notice Explainer (`/notice`)
- "What is this notice actually saying?" in simple language
- **Deadline, amount demanded, consequences, and sender** extracted clearly with deadline countdown next to original text
- **Urgency indicator** and an interactive "ab kya karna hai" action plan checklist
- Draft reply / clarification / time-extension / dispute request to the sender

### 🔁 Common to all pages
- **Free account required** (no guest access — sign up/login takes 10 seconds)
- **Per-user fair quota:** 15 analyses per user per day + short burst protection
- Upload **PDF or photo** (drag and drop) or paste text
- Language toggle: **Hinglish / Hindi / English**
- **Sensitive-data masking** (Aadhaar, PAN, phone numbers, optional email) before analysis
- One-click **copy** & direct **Gmail / WhatsApp** links for drafts
- Downloadable / printable **report** (print-optimized CSS for Save as PDF)
- **Auto-saved report history** by default (with a "Don't save" toggle and delete option)
- Clear disclaimers on every result

---

## 🧱 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 (Vite), Tailwind CSS v4, Framer Motion, Lucide Icons |
| PDF parsing | `pdfjs-dist` (runs in the browser) |
| Scanned docs / photos | Gemini Vision (up to 8 compressed JPEG pages via memory upload) |
| Backend | Node.js, Express 5, Zod, Multer (memory storage) |
| Database | MongoDB (Mongoose 9) |
| AI | Google Gemini API (`@google/genai` structured JSON output) |
| Deployment | Vercel (frontend), Render (backend), MongoDB Atlas |

> No admin panel and no credit system by design. The app stays simple and free to use.

---

## 🔄 How It Works

```
Upload (PDF / photo) or Paste Text
        │
        ▼
Browser: pdfjs-dist extracts text  ──(scanned PDF/photo?)──►  Render up to 8 JPEGs
        │
        ▼
Client-side masking of Aadhaar / PAN / phone numbers
        │
        ▼
POST /api/analyze/:type   (type = rent | offer | notice)
        │
        ▼
Express picks prompt + responseSchema + Zod validator for that document type
        │
        ▼
Gemini returns structured JSON (with in-memory SHA-256 TTL cache)
        │
        ▼
Result dashboard: Summary • Red Flags • Key Terms • Missing/Action Plan • Counter-Draft
        │
        ▼
(Optional) Save report to MongoDB — analysis only, never the original document
```

---

## 📁 Project Structure

```
SGS-Finding-Red-Flags/
├── client/                         # React (Vite) frontend
│   ├── public/images/              # Custom white+blue SVG illustrations
│   ├── src/
│   │   ├── components/
│   │   │   ├── analyzer/           # Shared engine: UploadZone, MaskingStep, ResultDashboard...
│   │   │   ├── common/             # SkeletonLoader, ConfirmModal
│   │   │   └── layout/             # Navbar, Footer, ProtectedRoute
│   │   ├── config/                 # documentTypes.js (per-type UI config)
│   │   ├── context/                # AuthContext.jsx
│   │   ├── lib/                    # api.js, pdfExtract.js, maskSensitive.js
│   │   ├── pages/                  # LandingPage, Rent/Offer/Notice, History, SavedReport, Auth, 404
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── vercel.json
│   └── package.json
│
├── server/                         # Node.js + Express 5 backend
│   ├── config/
│   │   ├── dbConfig.js             # MongoDB connection
│   │   └── documentTypes/          # sharedPromptRules.js, rent.js, offer.js, notice.js, index.js
│   ├── controllers/                # analyze.controller.js, report.controller.js, auth.controller.js
│   ├── middleware/                 # auth, rateLimiter, upload (memory), errorHandler
│   ├── models/                     # User.js, Report.js
│   ├── routes/                     # analyze.routes.js, report.routes.js, auth.routes.js
│   ├── services/                   # gemini.service.js
│   ├── utils/                      # AppError.js, cache.js, validators.js
│   └── server.js
│
├── .env.example
├── package.json                    # Root server dependencies & combined dev scripts
└── README.md
```

---

## 🔌 API Overview

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | No | Server & database health check |
| POST | `/api/auth/register` | No | Create a new user account (IP brute-force protected) |
| POST | `/api/auth/login` | No | Sign in and receive JWT (IP brute-force protected) |
| GET | `/api/auth/me` | Yes | Get current logged-in user and daily quota usage |
| GET | `/api/usage` | Yes | Get remaining daily analyses (`15/day`) and reset time |
| POST | `/api/analyze/:type` | Yes | Analyze document text or up to 8 page images (`rent`, `offer`, `notice`; 15/user/day + burst limit) |
| POST | `/api/draft` | Yes | Generate a counter-draft from selected red flags (per-user burst limit) |
| GET | `/api/reports` | Yes | List user's saved reports (supports `?type=rent\|offer\|notice`) |
| POST | `/api/reports` | Yes | Save an analysis report (no original doc stored) |
| GET | `/api/reports/:id` | Yes | Get a specific saved report |
| DELETE | `/api/reports/:id` | Yes | Delete a saved report |

---

## 🗄️ Database (MongoDB)

**Users**
```
name, email (unique, lowercase), passwordHash, createdAt
```

**Reports**
```
userId, documentType (rent | offer | notice), title, language,
summary, redFlags[], keyTerms{}, missingClauses[], riskScore,
riskReasoning, actionPlan[], deadlineInfo{}, drafts[], createdAt
```

> 🔒 **Login Required & Privacy-First:** Analysis requires a free authenticated account (no guest access) and enforces a 15/day per-user quota. Completed reports auto-save only the **analysis result** by default (with a "Don't save" toggle and delete option). The original document text or images are **never** stored.

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- A MongoDB Atlas cluster (free tier) or local MongoDB
- A Google Gemini API key

### 1. Install Dependencies
```bash
npm install
npm --prefix client install
```

### 2. Environment Variables
Copy `.env.example` to `.env` in the root folder and `client/.env.example` to `client/.env`:

Root `.env`:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash
CLIENT_URL=http://localhost:5173
```

`client/.env`:
```env
VITE_API_URL=http://localhost:5000
```

### 3. Run Locally
```bash
# Run backend + frontend together:
npm run dev:all

# Or run separately:
npm run dev        # Express backend on :5000
npm run client     # Vite React frontend on :5173
```

Open **http://localhost:5173**.

---

## ⚠️ Disclaimer

DocuSaathi uses AI and can make mistakes. It is built for **awareness and education only** and does **not** provide legal advice. Do not rely on it as the sole basis for signing, rejecting, or responding to any legal document. For important matters, consult a qualified lawyer.

---

## 👨‍💻 Author

**Gaurav Saha**
Full Stack Developer

[GitHub](https://github.com/Gauravsaha07/) • [LinkedIn](https://www.linkedin.com/in/gaurav-saha-2b805a36b/)

---

## 📄 License

This project is licensed under the ISC License.
