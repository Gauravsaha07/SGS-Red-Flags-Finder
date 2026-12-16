import { AlertTriangle, ShieldAlert } from "lucide-react";

export default function DisclaimerBanner({ isNotice = false }) {
  if (isNotice) {
    return (
      <div className="rounded-2xl border-2 border-amber-400 bg-amber-50 p-4 shadow-xs">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-extrabold text-amber-950">
              IMPORTANT AWARENESS NOTICE — READ CAREFULLY
            </p>
            <p className="mt-1 text-sm font-semibold leading-relaxed text-amber-900">
              Ye legal advice nahi hai, sirf awareness tool hai. Important decisions se
              pehle vakil se confirm karein. Always verify notice deadlines directly
              against the original text below before taking or delaying action.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs leading-relaxed text-amber-900 sm:text-sm">
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <p>
          <strong>Disclaimer:</strong> Ye legal advice nahi hai, sirf awareness tool
          hai. Important decisions se pehle vakil se confirm karein. State laws &amp;
          rules may vary.
        </p>
      </div>
    </div>
  );
}
