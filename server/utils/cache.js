import crypto from "crypto";

const DEFAULT_TTL_MS = 30 * 60 * 1000; // 30 minutes
const MAX_CACHE_ENTRIES = 200;

class MemoryCache {
  constructor(ttlMs = DEFAULT_TTL_MS, maxEntries = MAX_CACHE_ENTRIES) {
    this.ttlMs = ttlMs;
    this.maxEntries = maxEntries;
    this.store = new Map();
  }

  buildKey({ type, language, text, files }) {
    const hash = crypto.createHash("sha256");
    hash.update(`${type}|${language}|`);
    if (text) {
      hash.update(text.trim());
    } else if (Array.isArray(files) && files.length > 0) {
      for (const f of files) {
        hash.update(f.buffer);
      }
    }
    return hash.digest("hex");
  }

  get(key) {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return entry.value;
  }

  set(key, value) {
    if (this.store.size >= this.maxEntries) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey) this.store.delete(oldestKey);
    }
    this.store.set(key, {
      value,
      expiresAt: Date.now() + this.ttlMs,
    });
  }
}

export const analysisCache = new MemoryCache();
