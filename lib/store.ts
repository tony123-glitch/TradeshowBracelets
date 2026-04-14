// This module acts as the core key-value and rate-limit datastore.
// In a true serverless production environment, swap the Map implementations
// below with an external DB like Upstash Redis. The abstractions remain the same.

// Basic in-memory store for demonstrations (persists across hot reloads in dev, 
// and randomly across lambda warmup containers in production).
const globalCache = new Map<string, { value: any; expiry: number }>();

function setKV(key: string, value: any, ttlSeconds: number) {
  const expiry = Date.now() + ttlSeconds * 1000;
  globalCache.set(key, { value, expiry });
}

function getKV<T>(key: string): T | null {
  const item = globalCache.get(key);
  if (!item) return null;
  if (Date.now() > item.expiry) {
    globalCache.delete(key);
    return null;
  }
  return item.value as T;
}

// ------------------------------------------------------------------
// RATE LIMITING & ACCESS CONTROL
// ------------------------------------------------------------------

export interface UsageData {
  messageCount: number;
  totalTokens: number;
}

export const checkRateLimit = async (
  identifier: string, 
  dailyMessageCap: number
): Promise<{ allowed: boolean; remaining: number }> => {
  // identifier could be IP, or the unique wristband ?token= param
  const dateKey = new Date().toISOString().split('T')[0];
  const rateKey = `rate:${identifier}:${dateKey}`;
  
  const currentUsage = getKV<UsageData>(rateKey) || { messageCount: 0, totalTokens: 0 };
  
  if (currentUsage.messageCount >= dailyMessageCap) {
    return { allowed: false, remaining: 0 };
  }
  
  return { allowed: true, remaining: dailyMessageCap - currentUsage.messageCount };
};

export const recordUsage = async (
  identifier: string,
  tokensUsed: number
) => {
  const dateKey = new Date().toISOString().split('T')[0];
  const rateKey = `rate:${identifier}:${dateKey}`;
  
  const currentUsage = getKV<UsageData>(rateKey) || { messageCount: 0, totalTokens: 0 };
  
  setKV(rateKey, {
    messageCount: currentUsage.messageCount + 1,
    totalTokens: currentUsage.totalTokens + tokensUsed
  }, 60 * 60 * 24); // 24hr TTL
  
  // Track lifetime/monthly logic separately here if expanding to DB.
};

// ------------------------------------------------------------------
// DUPLICATE RESPONSE CACHING
// ------------------------------------------------------------------

export const getCachedResponse = async (promptOriginalString: string): Promise<string | null> => {
  // Minimalist hash equivalent for the lookup
  const hash = Buffer.from(promptOriginalString).toString('base64');
  const cacheKey = `response_cache:${hash}`;
  
  return getKV<string>(cacheKey);
};

export const setCachedResponse = async (promptOriginalString: string, response: string) => {
  const hash = Buffer.from(promptOriginalString).toString('base64');
  const cacheKey = `response_cache:${hash}`;
  
  // Cache repeated/common responses for 5 minutes (300 seconds)
  setKV(cacheKey, response, 300); 
};
