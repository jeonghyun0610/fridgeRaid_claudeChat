import type {
  GenerateRecipesResponse,
  PantryItem,
  RecipeMode,
  CurationSuggestion,
} from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

async function fetchAPI<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.error || `API error: ${res.status}`);
  }

  return res.json() as Promise<T>;
}

// 레시피 생성
export async function generateRecipes(params: {
  mode: RecipeMode;
  ingredients: string[];
  expiryDates?: Record<string, string>;
  userId?: string;
}): Promise<GenerateRecipesResponse> {
  return fetchAPI<GenerateRecipesResponse>('/api/recipes/generate', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

// 냉장고 재료 목록
export async function getPantryItems(userId: string): Promise<{ items: PantryItem[] }> {
  return fetchAPI<{ items: PantryItem[] }>(`/api/pantry/items?userId=${userId}`);
}

// 냉장고 재료 추가
export async function addPantryItems(
  userId: string,
  items: Array<{ name: string; quantity?: string; expiryDate?: string }>,
): Promise<{ items: PantryItem[] }> {
  return fetchAPI<{ items: PantryItem[] }>('/api/pantry/items', {
    method: 'POST',
    body: JSON.stringify({ userId, items }),
  });
}

// 냉장고 재료 삭제
export async function deletePantryItem(id: string): Promise<void> {
  await fetchAPI<void>(`/api/pantry/items/${id}`, { method: 'DELETE' });
}

// 유통기한 임박 재료
export async function getExpiringItems(
  userId: string,
  daysAhead = 3,
): Promise<{ items: (PantryItem & { daysLeft: number })[] }> {
  return fetchAPI(`/api/pantry/expiring?userId=${userId}&daysAhead=${daysAhead}`);
}

// AI 큐레이션
export async function getCuration(
  userId: string,
): Promise<{ suggestions: CurationSuggestion[] }> {
  return fetchAPI(`/api/pantry/curate?userId=${userId}`);
}
