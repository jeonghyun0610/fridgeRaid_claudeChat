import crypto from 'crypto';
import { getCached, setCached, CACHE_TTL } from '../lib/redis.js';

export function buildCacheKey(mode: string, ingredients: string[]): string {
  const sorted = [...ingredients].sort().join(',');
  const hash = crypto.createHash('md5').update(sorted).digest('hex').slice(0, 8);
  return `recipe:${mode}:${hash}`;
}

export async function getRecipeCache<T>(key: string): Promise<T | null> {
  return getCached<T>(key);
}

export async function setRecipeCache<T>(key: string, value: T): Promise<void> {
  await setCached(key, value, CACHE_TTL);
}
