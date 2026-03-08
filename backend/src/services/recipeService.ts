import Anthropic from '@anthropic-ai/sdk';
import { buildCacheKey, getRecipeCache, setRecipeCache } from './cacheService.js';
import { searchRelevantRecipes } from './ragService.js';
import { getMockRecipes } from './mockRecipes.js';

const MAX_TOKENS = 1500;
const IS_MOCK = !process.env.ANTHROPIC_API_KEY;

if (IS_MOCK) {
  console.log('[RecipeService] No ANTHROPIC_API_KEY — using mock recipes');
}

export type RecipeMode = 'fridge_only' | 'fridge_plus' | 'exotic' | 'planning';

export interface RecipeIngredient {
  name: string;
  amount: string;
  isRequired: boolean;
}

export interface Recipe {
  id: string;
  title: string;
  matchRate: number;
  difficulty: 'easy' | 'medium' | 'hard';
  cookTime: number;
  ingredients: RecipeIngredient[];
  steps: string[];
  aiComment: string;
  source: 'public_data' | 'spoonacular' | 'ai_generated';
  imageUrl?: string;
}

export interface GenerateRecipesResult {
  recipes: Recipe[];
  cached: boolean;
}

let anthropicClient: Anthropic | null = null;

function getAnthropic(): Anthropic {
  if (!anthropicClient) {
    anthropicClient = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! });
  }
  return anthropicClient;
}

function buildSystemPrompt(): string {
  return `당신은 한국 요리 전문가 AI입니다. 사용자가 제공한 재료로 만들 수 있는 레시피를 JSON 형식으로 반환합니다.

반드시 아래 JSON 배열 형식으로만 응답하세요. 다른 텍스트는 포함하지 마세요:
[
  {
    "id": "ai_고유번호",
    "title": "레시피 제목",
    "matchRate": 90,
    "difficulty": "easy" | "medium" | "hard",
    "cookTime": 20,
    "ingredients": [
      { "name": "재료명", "amount": "양", "isRequired": true }
    ],
    "steps": ["1단계 설명", "2단계 설명"],
    "aiComment": "이 레시피를 추천하는 이유 한 문장",
    "source": "ai_generated"
  }
]

규칙:
- matchRate는 0~100 사이 정수 (제공된 재료 대비 매칭률)
- cookTime은 분 단위 정수
- steps는 간결하고 명확하게
- aiComment는 재료 소진 관점에서 추천 이유 설명
- 반드시 유효한 JSON만 반환`;
}

function buildUserPrompt(
  mode: RecipeMode,
  ingredients: string[],
  expiryDates?: Record<string, string>,
  ragContext?: string,
): string {
  const ingredientList = ingredients.join(', ');
  const modeDescriptions: Record<RecipeMode, string> = {
    fridge_only: `재료 [${ingredientList}]만 사용하는 레시피 2개를 추천해주세요. 소금, 후추, 식용유 등 기본 양념은 허용됩니다.`,
    fridge_plus: `재료 [${ingredientList}]를 포함해서 모두 소진할 수 있는 레시피 2개를 추천해주세요. 추가 재료를 사용해도 됩니다.`,
    exotic: `해외 식재료 [${ingredientList}]의 특성을 잘 살린 레시피 2개를 추천해주세요. 재료 특성 설명도 aiComment에 포함해주세요.`,
    planning: `재료 [${ingredientList}]로 만들 수 있는 다양한 레시피 2개를 난이도와 조리시간이 다르게 추천해주세요.`,
  };

  let prompt = modeDescriptions[mode];

  if (expiryDates && Object.keys(expiryDates).length > 0) {
    const expiring = Object.entries(expiryDates)
      .map(([name, date]) => `${name}(${date}까지)`)
      .join(', ');
    prompt += `\n\n유통기한 임박 재료를 우선 소진해주세요: ${expiring}`;
  }

  if (ragContext) {
    prompt += `\n\n참고할 수 있는 유사 레시피:\n${ragContext}`;
  }

  return prompt;
}

export async function generateRecipes(
  mode: RecipeMode,
  ingredients: string[],
  expiryDates?: Record<string, string>,
  _userId?: string,
): Promise<GenerateRecipesResult> {
  // 1. 캐시 확인 (mock 캐시 포함)
  const cacheKey = buildCacheKey(mode, ingredients);
  const cached = await getRecipeCache<Recipe[]>(cacheKey);
  if (cached) {
    return { recipes: cached, cached: true };
  }

  // 2. API 키 없으면 mock 반환
  if (IS_MOCK) {
    const recipes = getMockRecipes(mode, ingredients);
    await setRecipeCache(cacheKey, recipes);
    return { recipes, cached: false };
  }

  // 3. RAG 검색 (Qdrant) — 실패해도 계속 진행
  let ragContext = '';
  try {
    const ragResults = await searchRelevantRecipes(ingredients);
    if (ragResults.length > 0) {
      ragContext = ragResults
        .slice(0, 5)
        .map(
          (r, i) =>
            `[레시피 ${i + 1}] ${r.title}\n재료: ${r.ingredients}\n조리법: ${r.steps.slice(0, 2).join(' → ')}`,
        )
        .join('\n\n');
    }
  } catch {
    // RAG 실패는 무시
  }

  // 4. Claude API 호출
  const anthropic = getAnthropic();
  const userPrompt = buildUserPrompt(mode, ingredients, expiryDates, ragContext);

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-5',
    max_tokens: MAX_TOKENS,
    system: buildSystemPrompt(),
    messages: [{ role: 'user', content: userPrompt }],
  });

  const content = message.content[0];
  if (content.type !== 'text') {
    throw new Error('Unexpected response type from Claude API');
  }

  // 5. JSON 파싱
  let recipes: Recipe[];
  try {
    const jsonText = content.text.trim();
    const parsed = JSON.parse(jsonText);
    recipes = Array.isArray(parsed) ? parsed : [parsed];
  } catch {
    throw new Error(`Failed to parse Claude response as JSON: ${content.text.slice(0, 200)}`);
  }

  // 6. 캐시 저장
  await setRecipeCache(cacheKey, recipes);

  return { recipes, cached: false };
}
