# 🛡️ DocuSaathi — Indian Legal Document Red-Flag Analyzer

> Upload your **rent agreement**, **offer letter**, or **legal/bank notice** and get a plain Hinglish / Hindi / English explanation, highlighted red flags, key terms in a table, and a ready-to-send counter-draft, in seconds and at zero cost.

![Status](https://img.shields.io/badge/status-in%20development-blue)
![Stack](https://img.shields.io/badge/stack-React%20%7C%20Node%20%7C%20MongoDB%20%7C%20Gemini-1d4ed8)
![License](https://img.shields.io/badge/license-MIT-green)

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

### 🏠 1. Rent Agreement Analyzer
- Simple-language summary of the whole agreement
- Red flags with severity (High / Medium / Low) and the original clause
- **Key terms table:** rent, security deposit, lock-in period, notice period, maintenance, rent escalation, deduction rules
- **Missing clauses checker:** deposit refund timeline, repair responsibility, police verification, etc.
- **Deposit risk score** (0–100)
- **Counter-draft generator** for the landlord (email / WhatsApp, selectable tone)

### 💼 2. Offer Letter Analyzer
- Summary of the offer in plain language
- Red flags: service bonds, hidden deductions, unfair probation or notice terms
- **Key terms table:** CTC breakup, in-hand salary, probation, bond amount, notice period, joining conditions
- **Counter-draft generator** for HR (negotiation email)

### 📨 3. Legal / Bank Notice Explainer
- "What is this notice actually saying?" in simple language
- **Deadline, amount demanded, consequences, and sender** extracted clearly
- **Urgency indicator** and a "what to do next" action plan
- Draft reply / clarification request to the sender

### 🔁 Common to all pages
- Upload **PDF or photo** (drag and drop)
- Language toggle: **Hinglish / Hindi / English**
- **Sensitive-data masking** (Aadhaar, PAN, phone numbers) before analysis
- One-click **copy** for drafts
- Downloadable / printable **report**
- Optional login and **saved report history**
- Clear disclaimers on every result

---

## 🧱 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite), Tailwind CSS |
| PDF parsing | `pdf.js` (runs in the browser) |
| Scanned docs / photos | Gemini vision (image sent for analysis) |
| Backend | Node.js, Express |
| Database | MongoDB (Mongoose) |
| AI | Google Gemini API |
| Deployment | Vercel (frontend), Render (backend), MongoDB Atlas (free tier) |

> No admin panel and no credit system by design. The app stays simple and free to use.

---

## 🔄 How It Works

```
Upload (PDF / photo)
        │
        ▼
Browser: pdf.js extracts text  ──(no text found?)──►  Treat as scanned → image route
        │
        ▼
Optional masking of Aadhaar / PAN / phone numbers
        │
        ▼
POST /api/analyze/:type   (type = rent | offer | notice)
        │
        ▼
Express picks the prompt + JSON schema for that document type
        │
        ▼
Gemini returns structured JSON
        │
        ▼
Result dashboard: Summary • Red Flags • Key Terms • Counter-Draft
        │
        ▼
(Optional) Save report to MongoDB — analysis only, never the original document
```

**Design principle:** one shared pipeline, with a small config per document type (prompt, output schema, result tabs). Adding a new document type later means adding one config file.

---

## 📁 Project Structure

```
docusaathi/
├── client/                     # React (Vite) frontend
│   ├── src/
│   │   ├── components/         # Upload, ResultTabs, RedFlagCard, KeyTermsTable, DraftBox...
│   │   ├── pages/              # Home, RentAnalyzer, OfferAnalyzer, NoticeAnalyzer, History
│   │   ├── lib/                # pdfExtract.js, maskSensitive.js, api.js
│   │   └── main.jsx
│   └── package.json
│
├── server/                     # Node.js + Express backend
│   ├── src/
│   │   ├── config/             # db.js, documentTypes/ (rent.js, offer.js, notice.js)
│   │   ├── controllers/        # analyze.controller.js, report.controller.js, auth.controller.js
│   │   ├── models/             # User.js, Report.js
│   │   ├── routes/             # analyze.routes.js, report.routes.js, auth.routes.js
│   │   ├── middleware/         # auth, rateLimiter, errorHandler
│   │   ├── services/           # gemini.service.js
│   │   └── server.js
│   └── package.json
│
└── README.md
```

---

## 🔌 API Overview

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/analyze/:type` | Analyze a document (`rent`, `offer`, `notice`) |
| POST | `/api/draft` | Generate a counter-draft from selected red flags |
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Log in |
| GET | `/api/reports` | List the user's saved reports |
| POST | `/api/reports` | Save a report |
| GET | `/api/reports/:id` | Get one saved report |
| DELETE | `/api/reports/:id` | Delete a saved report |

---

## 🗄️ Database (MongoDB)

**Users**
```
name, email, passwordHash, createdAt
```

**Reports**
```
userId, documentType (rent | offer | notice), title,
summary, redFlags[], keyTerms{}, missingClauses[], riskScore,
language, createdAt
```

> 🔒 Only the **analysis result** is stored, and only if the user chooses to save it. The original document text is **never** stored.

---

## 🔐 Privacy & Safety

- PDF text extraction happens **in the browser**, so files are not uploaded to our server for storage.
- Text is sent to the Gemini API only for analysis. Users are told this clearly before analysis.
- Optional **auto-masking** of Aadhaar, PAN, and phone numbers before sending.
- Every red flag shows the **exact original clause** so users can verify the AI's reading.
- The AI is instructed to say "not mentioned in the document" instead of guessing.
- Language is careful: "commonly considered one-sided", not "this is illegal". Rent and tenancy rules vary by state.
- Gemini API key lives **only on the server**.

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- A MongoDB Atlas cluster (free tier) or local MongoDB
- A Google Gemini API key

### 1. Clone
```bash
git clone https://github.com/Gauravsaha07/docusaathi.git
cd docusaathi
```

### 2. Backend
```bash
cd server
npm install
cp .env.example .env     # fill in the values below
npm run dev
```

`server/.env`
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
GEMINI_API_KEY=your_gemini_api_key
CLIENT_URL=http://localhost:5173
```

### 3. Frontend
```bash
cd client
npm install
cp .env.example .env
npm run dev
```

`client/.env`
```env
VITE_API_URL=http://localhost:5000
```

Open **http://localhost:5173**.

---

## 🎨 UI & Design

- Clean **white + blue** theme, trust-focused and easy on the eyes
- Fully responsive (mobile first, since most users are on phones)
- Severity colors for red flags (red / amber / green) against the blue theme
- Illustrations and imagery throughout the landing and analyzer pages

---

## 🗺️ Roadmap

- [x] Idea, scope, and architecture
- [ ] Shared analysis engine (upload, extraction, masking, Gemini pipeline)
- [ ] Rent Agreement page (end to end)
- [ ] Offer Letter page
- [ ] Legal / Bank Notice page
- [ ] Language toggle, history, report download
- [ ] Chat with your document
- [ ] Compare two agreements side by side
- [ ] "Before you sign" checklist
- [ ] Notice-period and deadline reminders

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

This project is licensed under the MIT License.
