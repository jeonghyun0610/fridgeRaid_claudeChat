import type { Recipe, RecipeMode } from './recipeService.js';

// 재료 키워드 → 샘플 레시피 매핑
const RECIPE_BANK: Recipe[] = [
  {
    id: 'mock_001',
    title: '계란볶음밥',
    matchRate: 95,
    difficulty: 'easy',
    cookTime: 10,
    ingredients: [
      { name: '달걀', amount: '2개', isRequired: true },
      { name: '밥', amount: '1공기', isRequired: true },
      { name: '대파', amount: '1/4대', isRequired: false },
      { name: '간장', amount: '1큰술', isRequired: false },
      { name: '식용유', amount: '1큰술', isRequired: false },
    ],
    steps: [
      '팬에 식용유를 두르고 중불로 달군다.',
      '달걀을 풀어 넣고 큰 덩어리가 생길 때쯤 밥을 넣는다.',
      '밥과 달걀을 잘 섞으며 볶는다.',
      '간장을 넣고 30초간 더 볶은 뒤 대파로 마무리한다.',
    ],
    aiComment: '달걀과 밥만 있으면 5분 안에 완성! 자취생의 국민 야식.',
    source: 'ai_generated',
  },
  {
    id: 'mock_002',
    title: '두부 된장찌개',
    matchRate: 88,
    difficulty: 'easy',
    cookTime: 15,
    ingredients: [
      { name: '두부', amount: '1/2모', isRequired: true },
      { name: '된장', amount: '2큰술', isRequired: true },
      { name: '대파', amount: '1/2대', isRequired: false },
      { name: '애호박', amount: '1/4개', isRequired: false },
      { name: '물', amount: '500ml', isRequired: false },
    ],
    steps: [
      '냄비에 물을 붓고 된장을 풀어 끓인다.',
      '두부를 한입 크기로 썰어 넣는다.',
      '애호박을 넣고 5분간 더 끓인다.',
      '대파를 넣고 불을 끈다.',
    ],
    aiComment: '두부 유통기한 임박? 된장찌개로 깔끔하게 소진하세요.',
    source: 'ai_generated',
  },
  {
    id: 'mock_003',
    title: '김치볶음밥',
    matchRate: 92,
    difficulty: 'easy',
    cookTime: 12,
    ingredients: [
      { name: '김치', amount: '1/2컵', isRequired: true },
      { name: '밥', amount: '1공기', isRequired: true },
      { name: '달걀', amount: '1개', isRequired: false },
      { name: '참기름', amount: '1/2큰술', isRequired: false },
      { name: '식용유', amount: '1큰술', isRequired: false },
    ],
    steps: [
      '팬에 식용유를 두르고 김치를 2분간 볶는다.',
      '밥을 넣고 함께 볶는다.',
      '참기름을 둘러 마무리한다.',
      '달걀 프라이를 만들어 위에 올린다.',
    ],
    aiComment: '묵은 김치일수록 맛있어요. 냉장고 김치 소진에 제격!',
    source: 'ai_generated',
  },
  {
    id: 'mock_004',
    title: '대파 달걀국',
    matchRate: 90,
    difficulty: 'easy',
    cookTime: 8,
    ingredients: [
      { name: '대파', amount: '1대', isRequired: true },
      { name: '달걀', amount: '2개', isRequired: true },
      { name: '국간장', amount: '1큰술', isRequired: false },
      { name: '참기름', amount: '1/2큰술', isRequired: false },
      { name: '물', amount: '400ml', isRequired: false },
    ],
    steps: [
      '냄비에 물을 끓이고 국간장으로 간을 맞춘다.',
      '대파를 어슷하게 썰어 넣는다.',
      '달걀을 풀어 천천히 국물에 흘려 넣는다.',
      '참기름을 두르고 불을 끈다.',
    ],
    aiComment: '대파와 달걀만 있어도 든든한 국 한 그릇 완성.',
    source: 'ai_generated',
  },
  {
    id: 'mock_005',
    title: '감자조림',
    matchRate: 85,
    difficulty: 'easy',
    cookTime: 20,
    ingredients: [
      { name: '감자', amount: '2개', isRequired: true },
      { name: '간장', amount: '2큰술', isRequired: false },
      { name: '설탕', amount: '1큰술', isRequired: false },
      { name: '참기름', amount: '1/2큰술', isRequired: false },
    ],
    steps: [
      '감자를 한입 크기로 썰어 물에 5분간 담근다.',
      '팬에 식용유를 두르고 감자를 중불에서 볶는다.',
      '간장, 설탕, 물 3큰술을 넣고 조린다.',
      '국물이 거의 없어지면 참기름을 넣고 마무리한다.',
    ],
    aiComment: '감자 하나로 밥반찬 해결! 일주일 보관도 가능해요.',
    source: 'ai_generated',
  },
  {
    id: 'mock_006',
    title: '양파 달걀 스크램블',
    matchRate: 87,
    difficulty: 'easy',
    cookTime: 8,
    ingredients: [
      { name: '양파', amount: '1/2개', isRequired: true },
      { name: '달걀', amount: '3개', isRequired: true },
      { name: '버터', amount: '1큰술', isRequired: false },
      { name: '소금', amount: '약간', isRequired: false },
      { name: '후추', amount: '약간', isRequired: false },
    ],
    steps: [
      '양파를 잘게 다진다.',
      '팬에 버터를 녹이고 양파를 볶는다.',
      '달걀을 풀어 소금, 후추로 간한 뒤 팬에 붓는다.',
      '약불에서 젓가락으로 저어가며 스크램블한다.',
    ],
    aiComment: '양파의 단맛이 달걀과 잘 어울려요. 빵과 함께 먹으면 더 좋아요.',
    source: 'ai_generated',
  },
  {
    id: 'mock_007',
    title: '돼지고기 김치찜',
    matchRate: 91,
    difficulty: 'medium',
    cookTime: 35,
    ingredients: [
      { name: '돼지고기', amount: '300g', isRequired: true },
      { name: '김치', amount: '1/2포기', isRequired: true },
      { name: '두부', amount: '1/2모', isRequired: false },
      { name: '고추장', amount: '1큰술', isRequired: false },
    ],
    steps: [
      '돼지고기는 한입 크기로 썬다.',
      '냄비에 김치, 돼지고기를 넣고 고추장을 풀어 볶는다.',
      '물을 자박하게 붓고 20분간 끓인다.',
      '두부를 넣고 10분 더 끓인다.',
    ],
    aiComment: '김치와 돼지고기, 두부를 한 번에 소진할 수 있는 메뉴!',
    source: 'ai_generated',
  },
  {
    id: 'mock_008',
    title: '당근 라페 (당근 샐러드)',
    matchRate: 89,
    difficulty: 'easy',
    cookTime: 10,
    ingredients: [
      { name: '당근', amount: '1개', isRequired: true },
      { name: '올리브오일', amount: '2큰술', isRequired: false },
      { name: '레몬즙', amount: '1큰술', isRequired: false },
      { name: '소금', amount: '약간', isRequired: false },
      { name: '설탕', amount: '1/2큰술', isRequired: false },
    ],
    steps: [
      '당근을 채칼로 얇게 채 썬다.',
      '소금을 뿌려 5분간 절인 뒤 물기를 짜낸다.',
      '올리브오일, 레몬즙, 설탕을 섞어 드레싱을 만든다.',
      '당근과 드레싱을 버무려 냉장고에 30분 보관 후 먹는다.',
    ],
    aiComment: '당근을 한 번에 소진할 수 있는 프랑스식 샐러드. 냉장 3일 보관 가능!',
    source: 'ai_generated',
  },
];

// 재료 키워드 → 레시피 태그 매핑
const INGREDIENT_TAGS: Record<string, string[]> = {
  달걀: ['mock_001', 'mock_004', 'mock_006'],
  계란: ['mock_001', 'mock_004', 'mock_006'],
  두부: ['mock_002', 'mock_007'],
  김치: ['mock_003', 'mock_007'],
  대파: ['mock_001', 'mock_002', 'mock_004'],
  파: ['mock_001', 'mock_002', 'mock_004'],
  감자: ['mock_005'],
  양파: ['mock_006'],
  당근: ['mock_008'],
  돼지고기: ['mock_007'],
  삼겹살: ['mock_007'],
};

function scoreRecipe(recipe: Recipe, ingredients: string[]): number {
  const lower = ingredients.map((i) => i.toLowerCase());
  let score = 0;
  for (const ing of lower) {
    if (INGREDIENT_TAGS[ing]?.includes(recipe.id)) score += 30;
    // 레시피 재료명에 직접 포함 여부
    if (recipe.ingredients.some((r) => r.name.includes(ing))) score += 20;
  }
  return score;
}

export function getMockRecipes(mode: RecipeMode, ingredients: string[]): Recipe[] {
  const scored = RECIPE_BANK.map((r) => ({
    recipe: r,
    score: scoreRecipe(r, ingredients),
  })).sort((a, b) => b.score - a.score);

  // 상위 2개 반환 (score > 0 우선, 없으면 기본 2개)
  const top = scored.filter((s) => s.score > 0).slice(0, 2);
  const result = top.length >= 2 ? top : scored.slice(0, 2);

  return result.map(({ recipe }) => {
    // 모드별 aiComment 오버라이드
    const modeComment: Partial<Record<RecipeMode, string>> = {
      fridge_plus: `${ingredients[0] ?? '재료'}를 비롯한 냉장고 재료를 모두 소진할 수 있어요!`,
      exotic: `해외 식재료와 함께 응용해보세요!`,
      planning: `이 레시피를 위해 ${recipe.ingredients.filter((i) => !i.isRequired).map((i) => i.name).join(', ')}를 추가로 구매해보세요.`,
    };
    return {
      ...recipe,
      aiComment: modeComment[mode] ?? recipe.aiComment,
      // 매칭률 재료 수 기준 재계산
      matchRate: Math.min(
        100,
        Math.round(
          (recipe.ingredients.filter((ri) =>
            ingredients.some((ing) => ri.name.includes(ing)),
          ).length /
            recipe.ingredients.length) *
            100,
        ) + 60,
      ),
    };
  });
}
