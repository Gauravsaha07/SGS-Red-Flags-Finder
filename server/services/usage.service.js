export const DAILY_ANALYZE_LIMIT = 15;
export const BURST_ANALYZE_PER_MIN = 5;
export const BURST_DRAFT_PER_MIN = 10;

// In-memory per-user daily usage map: userId -> { count, resetAt }
const dailyUsageMap = new Map();

function getNextIstMidnightTimestamp() {
  const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
  const nowIst = new Date(Date.now() + IST_OFFSET_MS);
  const nextMidnightUtcFromIst = Date.UTC(
    nowIst.getUTCFullYear(),
    nowIst.getUTCMonth(),
    nowIst.getUTCDate() + 1,
    0,
    0,
    0,
    0
  );
  return nextMidnightUtcFromIst - IST_OFFSET_MS;
}

export function formatResetTimeHint(resetAtMs) {
  const diffMs = Math.max(0, resetAtMs - Date.now());
  const totalMinutes = Math.ceil(diffMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  const istTimeStr = new Date(resetAtMs).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    day: "numeric",
    month: "short",
  });

  if (hours > 0) {
    return `${hours} ghante ${minutes} minute baad (${istTimeStr} IST)`;
  }
  return `${minutes} minute baad (${istTimeStr} IST)`;
}

function getOrResetEntry(userId) {
  const key = String(userId);
  const now = Date.now();
  let entry = dailyUsageMap.get(key);

  if (!entry || now >= entry.resetAt) {
    entry = {
      count: 0,
      resetAt: getNextIstMidnightTimestamp(),
    };
    dailyUsageMap.set(key, entry);
  }

  return entry;
}

export function getUserUsage(userId) {
  const entry = getOrResetEntry(userId);
  const remainingToday = Math.max(0, DAILY_ANALYZE_LIMIT - entry.count);
  return {
    dailyLimit: DAILY_ANALYZE_LIMIT,
    usedToday: entry.count,
    remainingToday,
    resetsAt: new Date(entry.resetAt).toISOString(),
    resetsInText: formatResetTimeHint(entry.resetAt),
    burstLimitPerMinute: BURST_ANALYZE_PER_MIN,
  };
}

export function consumeUserDailyAnalysis(userId) {
  const entry = getOrResetEntry(userId);
  if (entry.count >= DAILY_ANALYZE_LIMIT) {
    return {
      allowed: false,
      usage: getUserUsage(userId),
    };
  }
  entry.count += 1;
  return {
    allowed: true,
    usage: getUserUsage(userId),
  };
}
