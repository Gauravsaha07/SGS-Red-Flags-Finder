/**
 * Client-side PII masking before sending document text to the backend / Gemini API.
 * Masks Aadhaar (12 digits, with/without spaces/hyphens), PAN (AAAAA9999A),
 * Indian phone numbers (+91 / 10-digit mobile), and optionally emails.
 */

const AADHAAR_REGEX = /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g;
const PAN_REGEX = /\b[A-Z]{5}\d{4}[A-Z]\b/gi;
const PHONE_REGEX = /(?:\+91[\s-]?|0)?\b[6-9]\d{4}[\s-]?\d{5}\b/g;
const EMAIL_REGEX = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;

export function detectAndMaskSensitiveData(
  text,
  { maskAadhaar = true, maskPan = true, maskPhone = true, maskEmail = false } = {}
) {
  if (!text) {
    return {
      maskedText: "",
      counts: { aadhaar: 0, pan: 0, phone: 0, email: 0, total: 0 },
    };
  }

  let output = text;
  const counts = { aadhaar: 0, pan: 0, phone: 0, email: 0, total: 0 };

  if (maskAadhaar) {
    output = output.replace(AADHAAR_REGEX, (match) => {
      counts.aadhaar += 1;
      const digits = match.replace(/\D/g, "");
      return `XXXX-XXXX-${digits.slice(-4)}`;
    });
  }

  if (maskPan) {
    output = output.replace(PAN_REGEX, () => {
      counts.pan += 1;
      return "[PAN_MASKED]";
    });
  }

  if (maskPhone) {
    output = output.replace(PHONE_REGEX, (match) => {
      counts.phone += 1;
      const digits = match.replace(/\D/g, "");
      return `+91-XXXXXX${digits.slice(-4)}`;
    });
  }

  if (maskEmail) {
    output = output.replace(EMAIL_REGEX, () => {
      counts.email += 1;
      return "[EMAIL_MASKED]";
    });
  }

  counts.total = counts.aadhaar + counts.pan + counts.phone + counts.email;

  return { maskedText: output, counts };
}
