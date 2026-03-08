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

export interface GenerateRecipesResponse {
  recipes: Recipe[];
  cached: boolean;
}

export interface PantryItem {
  id: string;
  user_id: string;
  name: string;
  quantity: string | null;
  expiry_date: string | null;
  daysLeft?: number;
  created_at: string;
}

export interface CurationSuggestion {
  ingredient: string;
  message: string;
  suggestedRecipes: Recipe[];
}

export const MODE_CONFIG: Record<
  RecipeMode,
  { label: string; description: string; icon: string; color: string }
> = {
  fridge_only: {
    label: '자취생 냉털',
    description: '있는 재료만으로 뚝딱!',
    icon: '🍳',
    color: 'bg-primary-500',
  },
  fridge_plus: {
    label: '주부 유통기한 관리',
    description: '유통기한 임박 재료를 먼저!',
    icon: '📅',
    color: 'bg-amber-500',
  },
  exotic: {
    label: '해외 식재료 탐험',
    description: '낯선 재료로 특별한 요리',
    icon: '🌏',
    color: 'bg-purple-500',
  },
  planning: {
    label: '장보기 전 탐색',
    description: '살까 말까? 먼저 레시피 확인',
    icon: '🛒',
    color: 'bg-blue-500',
  },
};

export const DIFFICULTY_LABEL: Record<Recipe['difficulty'], string> = {
  easy: '쉬움',
  medium: '보통',
  hard: '어려움',
};

export const SOURCE_LABEL: Record<Recipe['source'], string> = {
  public_data: '공공데이터',
  spoonacular: 'Spoonacular',
  ai_generated: 'AI 생성',
};
