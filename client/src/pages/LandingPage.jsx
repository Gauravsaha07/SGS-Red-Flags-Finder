import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Home,
  Briefcase,
  FileWarning,
  ArrowRight,
  Upload,
  Lock,
  Sparkles,
  MessageSquareText,
  Languages,
  Quote,
  Gauge,
  Printer,
  ChevronDown,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const DOC_CARDS = [
  {
    to: "/rent",
    title: "Rent Agreement Analyzer",
    badge: "Most Popular",
    desc: "PG, hostel, ya flat lene se pehle lock-in traps, arbitrary deductions, aur missing deposit refund timelines pakdo.",
    bullets: ["Deposit Risk Score (0–100)", "Missing Clauses Checker", "Landlord Counter-Draft"],
    icon: Home,
    image: "/images/banner-rent.svg",
  },
  {
    to: "/offer",
    title: "Offer Letter Analyzer",
    badge: "For Freshers",
    desc: "Joining se pehle CTC vs in-hand truth, 2-year service bonds, 90-day notice period, aur one-sided probation samjho.",
    bullets: ["Bond & Clawback Alerts", "CTC Breakup Clarity", "HR Negotiation Draft"],
    icon: Briefcase,
    image: "/images/banner-offer.svg",
  },
  {
    to: "/notice",
    title: "Legal / Bank Notice Explainer",
    badge: "Urgency Guide",
    desc: "Bank recovery letter ya legal notice milne par panic mat karo. Real deadline, demanded amount, aur next steps turant jaano.",
    bullets: ["Urgency & Deadline Countdown", "Step-by-Step Action Plan", "Calm Reply Draft"],
    icon: FileWarning,
    image: "/images/banner-notice.svg",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Sign In Free & Upload",
    desc: "Apne free account se login karke PDF, scanned pages, ya phone photos upload karo — ya text paste karo.",
    icon: Upload,
  },
  {
    step: "02",
    title: "Mask Personal Info",
    desc: "Browser mein hi Aadhaar, PAN, aur phone numbers auto-mask ho jaate hain before sending.",
    icon: Lock,
  },
  {
    step: "03",
    title: "AI Spots Red Flags",
    desc: "Hinglish, Hindi, ya English mein har risky clause ka matlab + exact original quote dekho.",
    icon: Sparkles,
  },
  {
    step: "04",
    title: "Copy Draft & Auto-Save",
    desc: "Polite Email ya WhatsApp reply copy karo aur summary automatically History mein save pao.",
    icon: MessageSquareText,
  },
];

const FEATURES = [
  {
    title: "Exact Original Quote",
    desc: "Every red flag displays the verbatim clause from your document so you can verify AI output yourself.",
    icon: Quote,
  },
  {
    title: "Hinglish / Hindi / English",
    desc: "Switch output language anytime and re-read complex legalese in everyday student-friendly words.",
    icon: Languages,
  },
  {
    title: "Risk & Urgency Gauge",
    desc: "Instant 0–100 score highlighting how safe or one-sided your agreement is before you commit.",
    icon: Gauge,
  },
  {
    title: "One-Click Counter-Drafts",
    desc: "Choose Polite, Friendly, or Firm tone and open directly in Gmail or WhatsApp.",
    icon: MessageSquareText,
  },
  {
    title: "Zero Document Storage",
    desc: "PDF text is extracted in your browser. Original files and photos are never saved to any database.",
    icon: Lock,
  },
  {
    title: "Print / Save as PDF",
    desc: "Export a clean formatted awareness report to discuss with parents, seniors, or a lawyer.",
    icon: Printer,
  },
];

const FAQS = [
  {
    q: "Kya DocuSaathi legal advice deta hai?",
    a: "Nahi. DocuSaathi sirf ek AI awareness tool hai jo aapko document ke clauses simple language mein samjhata hai aur common one-sided terms highlight karta hai. Important legal decisions ke liye hamesha qualified advocate se consult karein.",
  },
  {
    q: "Kya mera rent agreement ya offer letter server par save hota hai?",
    a: "Bilkul nahi. Text PDFs browser ke andar hi extract hote hain, aur original text ya photos kabhi database mein store nahi hote. Completed reports ki summary aur red flags aapki History mein auto-save hoti hain (jise aap 'Don't save' toggle se band ya kabhi bhi delete kar sakte hain).",
  },
  {
    q: "Mere paas sirf phone se li gayi photos ya scanned PDF hai — kya wo chalega?",
    a: "Haan! Agar PDF scanned hai (text selectable nahi hai) ya aapne photos upload ki hain, toh DocuSaathi automatically pages ko compress karke Gemini Vision se padhta hai (up to 8 pages).",
  },
  {
    q: "Kya document analyze karne ke liye account zaroori hai?",
    a: "Haan, misuse rokne aur har user ko fair quota dene ke liye free DocuSaathi account zaroori hai (no guest access). Sign up 100% free hai — har user ko rozana 15 analyses milti hain, bina kisi payment ya credit card ke.",
  },
];

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState(0);
  const { isAuthenticated } = useAuth();

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-blue-100/80 bg-gradient-to-b from-blue-50/70 via-white to-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:px-8 lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-xs font-bold text-blue-700">
              <ShieldCheck className="h-4 w-4" />
              Free Account • 15 Daily Document Checks for Indian Students
            </span>

            <h1 className="mt-5 font-display text-3xl leading-tight font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              Sign Karne Se Pehle{" "}
              <span className="bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                Red Flags Pakdo.
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Upload your <strong>Rent Agreement</strong>, <strong>Offer Letter</strong>,
              or <strong>Legal / Bank Notice</strong>. Get a simple Hinglish, Hindi, or
              English breakdown, exact clause quotes, and a polite reply draft in
              seconds.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to={isAuthenticated ? "/rent" : "/register"}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-blue-600/25 transition hover:-translate-y-0.5 hover:bg-blue-700"
              >
                <span>
                  {isAuthenticated
                    ? "Analyze a Document Now"
                    : "Create Free Account to Start"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#analyzers"
                className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-5 py-3.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
              >
                Explore All 3 Tools
              </a>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-blue-600" />
                Free account required (15 checks/day)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-blue-600" />
                Aadhaar &amp; PAN auto-masking
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-blue-600" />
                Auto-saved private history
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-6"
          >
            <div className="relative rounded-3xl border border-blue-100 bg-white p-3 shadow-xl shadow-blue-900/5">
              <img
                src="/images/hero-docusaathi.svg"
                alt="DocuSaathi scanning a legal agreement for red flags"
                className="h-auto w-full rounded-2xl"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* 3 Document Analyzers */}
      <section id="analyzers" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold tracking-wider text-blue-600 uppercase">
            One Shared Engine • Three Dedicated Analyzers
          </span>
          <h2 className="mt-2 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Choose What You Want to Check Today
          </h2>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Each analyzer requires a free DocuSaathi account and uses specialized Indian
            legal awareness prompts tailored to that document.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {DOC_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.to}
                whileHover={{ y: -4 }}
                className="flex flex-col justify-between rounded-3xl border border-blue-100 bg-white p-6 shadow-sm transition hover:border-blue-300 hover:shadow-lg"
              >
                <div>
                  <div className="mb-4 overflow-hidden rounded-2xl border border-blue-50 bg-blue-50/40 p-2">
                    <img
                      src={card.image}
                      alt={card.title}
                      loading="lazy"
                      className="h-40 w-full object-contain"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                      {card.badge}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold text-slate-900">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {card.desc}
                  </p>
                  <ul className="mt-4 space-y-2 text-xs font-medium text-slate-700">
                    {card.bullets.map((b) => (
                      <li key={b} className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-600" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to={isAuthenticated ? card.to : "/login"}
                  state={isAuthenticated ? undefined : { from: card.to }}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
                >
                  <span>
                    {isAuthenticated ? "Analyze now" : "Login karke analyze karein"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Static Marketing Before / After Explanation */}
      <section className="border-y border-blue-100 bg-blue-50/40 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold tracking-wider text-blue-600 uppercase">
              See What DocuSaathi Catches
            </span>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
              From Confusing Legalese to Clear Action
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-red-200 bg-white p-6 shadow-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-700">
                <AlertTriangle className="h-3.5 w-3.5" />
                BEFORE: Hidden Clause in Agreement
              </span>
              <blockquote className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700 italic">
                &ldquo;The Licensee shall be bound by an irrevocable lock-in period of 9
                months, failure of which shall entail absolute forfeiture of the entire
                security deposit of Rs. 1,50,000, while the Licensor may determine this
                license at any time by 15 days notice.&rdquo;
              </blockquote>
              <p className="mt-3 text-xs text-slate-500">
                Most students skim past this 1 sentence and lose ₹1.5 Lakh if their
                college or internship location changes.
              </p>
            </div>

            <div className="rounded-3xl border border-blue-200 bg-white p-6 shadow-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                <ShieldCheck className="h-3.5 w-3.5" />
                AFTER: DocuSaathi Hinglish Breakdown
              </span>
              <div className="mt-4 space-y-3">
                <div className="rounded-xl bg-red-50/70 p-3 text-sm text-slate-800">
                  <strong className="text-red-700">High Risk — One-Sided Lock-in:</strong>{" "}
                  Aap 9 mahine se pehle ghar nahi chhod sakte warna poora ₹1.5L deposit
                  forfeit ho jayega, lekin landlord sirf 15 din ke notice par aapko nikaal
                  sakta hai. Ye commonly one-sided maana jaata hai.
                </div>
                <div className="rounded-xl bg-emerald-50/70 p-3 text-sm text-emerald-950">
                  <strong className="text-emerald-800">Safer Alternative:</strong> Both
                  parties should have mutual lock-in (e.g., 3–6 months) and equal 1-month
                  notice period, with pro-rata refund rules.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold tracking-wider text-blue-600 uppercase">
            4 Simple Steps
          </span>
          <h2 className="mt-2 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
            How DocuSaathi Works
          </h2>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="relative rounded-2xl border border-blue-100 bg-white p-6 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-display text-2xl font-extrabold text-blue-100">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Features Grid */}
      <section className="border-t border-blue-100 bg-slate-50/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold tracking-wider text-blue-600 uppercase">
              Built for Trust &amp; Clarity
            </span>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Everything You Need Before Signing
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs transition hover:border-blue-200"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold text-slate-900">
                    {f.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {f.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Privacy & Trust Section */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-br from-blue-700 via-blue-600 to-blue-800 p-8 text-white shadow-xl sm:p-12">
          <div className="grid items-center gap-8 md:grid-cols-3">
            <div className="md:col-span-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold">
                <Lock className="h-3.5 w-3.5" />
                Privacy-First Architecture
              </div>
              <h2 className="mt-4 font-display text-2xl font-extrabold sm:text-3xl">
                Your Original Documents Stay With You — Always.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-blue-100 sm:text-base">
                PDFs are parsed directly in your browser using <code>pdf.js</code>.
                Sensitive Aadhaar, PAN, and phone numbers are auto-masked before
                reaching the AI model, and we never save original document text or
                uploaded photos in our database.
              </p>
            </div>

            <div className="flex flex-col gap-3 rounded-2xl bg-white/10 p-5 backdrop-blur-xs">
              <div className="flex items-center gap-2.5 text-sm font-semibold">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-blue-200" />
                <span>In-browser PDF text extraction</span>
              </div>
              <div className="flex items-center gap-2.5 text-sm font-semibold">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-blue-200" />
                <span>Client-side Aadhaar / PAN masking</span>
              </div>
              <div className="flex items-center gap-2.5 text-sm font-semibold">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-blue-200" />
                <span>Zero disk or DB file storage</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="mx-auto max-w-4xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="mt-8 space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-bold text-slate-900 hover:bg-slate-50 sm:text-base"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-blue-600 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-slate-100 bg-blue-50/20 px-5 py-4 text-sm leading-relaxed text-slate-600">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Final CTA */}
      <section className="border-t border-blue-100 bg-blue-50/60 py-14 text-center">
        <div className="mx-auto max-w-3xl px-4">
          <h2 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Ready to Check Your Document in 15 Seconds?
          </h2>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Create your free account (15 daily analyses included) and pick your document
            type below.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to={isAuthenticated ? "/rent" : "/login"}
              state={isAuthenticated ? undefined : { from: "/rent" }}
              className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-blue-700"
            >
              Rent Agreement
            </Link>
            <Link
              to={isAuthenticated ? "/offer" : "/login"}
              state={isAuthenticated ? undefined : { from: "/offer" }}
              className="rounded-xl border border-blue-200 bg-white px-5 py-3 text-sm font-bold text-blue-700 hover:bg-blue-50"
            >
              Offer Letter
            </Link>
            <Link
              to={isAuthenticated ? "/notice" : "/login"}
              state={isAuthenticated ? undefined : { from: "/notice" }}
              className="rounded-xl border border-blue-200 bg-white px-5 py-3 text-sm font-bold text-blue-700 hover:bg-blue-50"
            >
              Legal / Bank Notice
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
