function formatTermValue(val) {
  if (val === null || val === undefined) return "Mention nahi hai";
  if (Array.isArray(val)) {
    const clean = val.filter(Boolean);
    if (clean.length === 0) return "Mention nahi hai";
    return clean;
  }
  const str = String(val).trim();
  if (!str || str.toLowerCase() === "n/a" || str.toLowerCase() === "none") {
    return "Mention nahi hai";
  }
  return str;
}

export default function KeyTermsTable({ keyTerms = {}, keyTermLabels = {} }) {
  const keys = Object.keys(keyTermLabels).length
    ? Object.keys(keyTermLabels)
    : Object.keys(keyTerms || {});

  if (keys.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        No structured key terms extracted for this document.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-blue-100 bg-blue-50/70 text-xs font-bold tracking-wider text-blue-900 uppercase">
              <th className="px-5 py-3.5 sm:w-1/3">Term / Clause</th>
              <th className="px-5 py-3.5">What Document States</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {keys.map((key) => {
              const label = keyTermLabels[key] || key;
              const formatted = formatTermValue(keyTerms?.[key]);
              const isMissing =
                formatted === "Mention nahi hai" ||
                (typeof formatted === "string" &&
                  formatted.toLowerCase().includes("mention nahi hai"));

              return (
                <tr key={key} className="transition hover:bg-blue-50/20">
                  <td className="px-5 py-4 align-top font-semibold text-slate-800">
                    {label}
                  </td>
                  <td className="px-5 py-4 align-top text-slate-700">
                    {Array.isArray(formatted) ? (
                      <ul className="list-disc space-y-1 pl-4">
                        {formatted.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    ) : isMissing ? (
                      <span className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
                        {formatted}
                      </span>
                    ) : (
                      <span>{formatted}</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
