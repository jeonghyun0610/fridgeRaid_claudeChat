import { z } from 'zod';

const PUBLIC_DATA_BASE_URL =
  'https://openapi.foodsafetykorea.go.kr/api';

const RcpSchema = z.object({
  RCP_SEQ: z.string(),
  RCP_NM: z.string(),
  RCP_WAY2: z.string(),
  RCP_PAT2: z.string(),
  INFO_WGT: z.string().optional(),
  INFO_ENG: z.string().optional(),
  RCP_PARTS_DTLS: z.string(),
  MANUAL01: z.string().optional(),
  MANUAL02: z.string().optional(),
  MANUAL03: z.string().optional(),
  MANUAL04: z.string().optional(),
  MANUAL05: z.string().optional(),
  MANUAL06: z.string().optional(),
  MANUAL07: z.string().optional(),
  MANUAL08: z.string().optional(),
  MANUAL09: z.string().optional(),
  MANUAL10: z.string().optional(),
  ATT_FILE_NO_MAIN: z.string().optional(),
  RCP_NA_TIP: z.string().optional(),
});

export type RcpItem = z.infer<typeof RcpSchema>;

export interface NormalizedRecipe {
  id: string;
  title: string;
  cookingMethod: string;
  category: string;
  ingredients: string;
  steps: string[];
  imageUrl: string;
  tip: string;
  source: 'public_data';
}

export async function fetchPublicRecipes(
  startIdx: number = 1,
  endIdx: number = 100,
): Promise<RcpItem[]> {
  const apiKey = process.env.PUBLIC_DATA_API_KEY;
  if (!apiKey) {
    throw new Error('PUBLIC_DATA_API_KEY is not set');
  }

  const url = `${PUBLIC_DATA_BASE_URL}/${apiKey}/COOKRCP01/json/${startIdx}/${endIdx}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Public data API error: ${response.status}`);
  }

  const json = (await response.json()) as {
    COOKRCP01?: { row?: unknown[]; RESULT?: { CODE: string; MSG: string } };
  };

  const result = json.COOKRCP01;
  if (!result || result.RESULT?.CODE !== 'INFO-000') {
    throw new Error(`API returned error: ${result?.RESULT?.MSG || 'Unknown error'}`);
  }

  const rows = result.row || [];
  return rows.map((row) => RcpSchema.parse(row));
}

export function normalizeRecipe(item: RcpItem): NormalizedRecipe {
  const steps = [
    item.MANUAL01,
    item.MANUAL02,
    item.MANUAL03,
    item.MANUAL04,
    item.MANUAL05,
    item.MANUAL06,
    item.MANUAL07,
    item.MANUAL08,
    item.MANUAL09,
    item.MANUAL10,
  ]
    .filter((s): s is string => !!s && s.trim() !== '')
    .map((s) => s.trim());

  return {
    id: `public_${item.RCP_SEQ}`,
    title: item.RCP_NM,
    cookingMethod: item.RCP_WAY2,
    category: item.RCP_PAT2,
    ingredients: item.RCP_PARTS_DTLS,
    steps,
    imageUrl: item.ATT_FILE_NO_MAIN || '',
    tip: item.RCP_NA_TIP || '',
    source: 'public_data',
  };
}

export async function fetchRecipesByIngredients(
  ingredients: string[],
): Promise<NormalizedRecipe[]> {
  // 공공데이터 API는 전체 목록을 가져온 후 로컬 필터링
  const allRecipes = await fetchPublicRecipes(1, 1000);
  const keyword = ingredients.join('|');
  const regex = new RegExp(ingredients.map((i) => i.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'i');

  return allRecipes
    .filter((r) => regex.test(r.RCP_PARTS_DTLS))
    .slice(0, 20)
    .map(normalizeRecipe);
}
