import { rateLimit } from "express-rate-limit";
import {
  BURST_ANALYZE_PER_MIN,
  BURST_DRAFT_PER_MIN,
  consumeUserDailyAnalysis,
  formatResetTimeHint,
} from "../services/usage.service.js";

function formatSecondsRemaining(resetTime) {
  if (!resetTime) return "60 seconds";
  const secs = Math.max(1, Math.ceil((resetTime.getTime() - Date.now()) / 1000));
  return `${secs} seconds`;
}

// Per-user short burst limiter for document analysis
export const analyzeBurstLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: BURST_ANALYZE_PER_MIN,
  keyGenerator: (req) => `analyze:${req.user?._id}`,
  validate: { keyGeneratorIpFallback: false },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    const waitStr = formatSecondsRemaining(req.rateLimit?.resetTime);
    res.status(429).json({
      success: false,
      message: `Thoda slow down! Ek minute mein maximum ${BURST_ANALYZE_PER_MIN} analyses kar sakte hain. Ye burst limit ${waitStr} mein reset hogi.`,
    });
  },
});

// Per-user daily quota limiter (15 analyses per day)
export function analyzeDailyLimiter(req, res, next) {
  if (!req.user?._id) {
    return res.status(401).json({
      success: false,
      message: "Analyze karne ke liye pehle login karein.",
    });
  }

  const { allowed, usage } = consumeUserDailyAnalysis(req.user._id);
  res.setHeader("X-Daily-Limit", usage.dailyLimit);
  res.setHeader("X-Daily-Remaining", usage.remainingToday);

  if (!allowed) {
    const resetMsg = formatResetTimeHint(new Date(usage.resetsAt).getTime());
    return res.status(429).json({
      success: false,
      message: `Aapne aaj ki ${usage.dailyLimit} analyses ki daily limit poori kar li hai. Aapki limit ${resetMsg} par reset hogi.`,
      usage,
    });
  }

  next();
}

// Per-user burst limiter for draft generation
export const draftLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: BURST_DRAFT_PER_MIN,
  keyGenerator: (req) => `draft:${req.user?._id}`,
  validate: { keyGeneratorIpFallback: false },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    const waitStr = formatSecondsRemaining(req.rateLimit?.resetTime);
    res.status(429).json({
      success: false,
      message: `Bahut jaldi-jaldi drafts generate ho rahe hain! Please ${waitStr} baad dobara try karein.`,
    });
  },
});

// IP-based brute-force protection on login and register
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message:
        "Bahut zyada login/register attempts ho gaye hain. Please 15 minutes baad try karein.",
    });
  },
});
