import { Link } from "react-router-dom";
import { ShieldCheck, Lock, AlertTriangle } from "lucide-react";

export default function Footer() {
  return (
    <footer className="no-print border-t border-blue-100 bg-slate-50/70">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <span className="font-display text-lg font-extrabold text-slate-900">
                Docu<span className="text-blue-600">Saathi</span>
              </span>
            </Link>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600">
              Built for Indian students, bachelors, and freshers to decode long English
              legal documents before signing or replying — free, private, and clear.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-blue-100 bg-blue-50/70 px-3 py-1.5 text-xs font-medium text-blue-800">
              <Lock className="h-3.5 w-3.5 text-blue-600" />
              <span>Original documents are never stored in our database.</span>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-wider text-slate-900 uppercase">
              Analyzers
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link to="/rent" className="hover:text-blue-600">
                  Rent Agreement Analyzer
                </Link>
              </li>
              <li>
                <Link to="/offer" className="hover:text-blue-600">
                  Offer Letter Analyzer
                </Link>
              </li>
              <li>
                <Link to="/notice" className="hover:text-blue-600">
                  Legal / Bank Notice Explainer
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-wider text-slate-900 uppercase">
              Account
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link to="/history" className="hover:text-blue-600">
                  Saved Reports
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-blue-600">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-blue-600">
                  Create Free Account
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-900">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p>
              <strong>Awareness Disclaimer:</strong> Ye legal advice nahi hai, sirf
              awareness tool hai. DocuSaathi uses AI to highlight potentially one-sided
              clauses and explain terms in plain language. Tenancy, labour, and banking
              rules vary by state. Important decisions se pehle qualified vakil (lawyer)
              se zaroor confirm karein.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-2 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} DocuSaathi (SGS Finding Red Flags). Free awareness tool.</p>
          <p>Made for Indian Students &amp; Freshers</p>
        </div>
      </div>
    </footer>
  );
}
