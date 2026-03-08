import { Redis } from '@upstash/redis';

// 인메모리 폴백 (API 키 없을 때)
const memoryStore = new Map<string, { value: unknown; expiresAt: number }>();

function memGet<T>(key: string): T | null {
  const entry = memoryStore.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    memoryStore.delete(key);
    return null;
  }
  return entry.value as T;
}

function memSet(key: string, value: unknown, ttlSeconds: number): void {
  memoryStore.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
}

let redisClient: Redis | null = null;
const IS_MOCK = !process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN;

if (IS_MOCK) {
  console.log('[Redis] No credentials — using in-memory cache');
} else {
  redisClient = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL!,
    token: process.env.UPSTASH_REDIS_REST_TOKEN!,
  });
}

export const CACHE_TTL = 60 * 60 * 24;

export async function getCached<T>(key: string): Promise<T | null> {
  if (IS_MOCK) return memGet<T>(key);
  try {
    return await redisClient!.get<T>(key);
  } catch (error) {
    console.error('[Redis] getCached error:', error);
    return null;
  }
}

export async function setCached<T>(key: string, value: T, ttl = CACHE_TTL): Promise<void> {
  if (IS_MOCK) {
    memSet(key, value, ttl);
    return;
  }
  try {
    await redisClient!.setex(key, ttl, JSON.stringify(value));
  } catch (error) {
    console.error('[Redis] setCached error:', error);
  }
}
