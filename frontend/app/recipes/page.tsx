'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import RecipeCard from '@/components/RecipeCard';
import { generateRecipes } from '@/lib/api';
import type { Recipe, RecipeMode } from '@/lib/types';
import { MODE_CONFIG } from '@/lib/types';

function RecipesContent() {
  const searchParams = useSearchParams();
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [cached, setCached] = useState(false);

  const mode = (searchParams.get('mode') || 'fridge_only') as RecipeMode;
  const ingredientsParam = searchParams.get('ingredients') || '';
  const expiryDatesParam = searchParams.get('expiryDates');

  const ingredients = ingredientsParam ? ingredientsParam.split(',').filter(Boolean) : [];
  const expiryDates = expiryDatesParam ? JSON.parse(expiryDatesParam) : undefined;

  useEffect(() => {
    if (ingredients.length === 0) {
      setError('재료가 없습니다. 다시 입력해주세요.');
      setIsLoading(false);
      return;
    }

    generateRecipes({ mode, ingredients, expiryDates })
      .then((result) => {
        setRecipes(result.recipes);
        setCached(result.cached);
      })
      .catch((err: Error) => {
        setError(err.message || '레시피를 불러오지 못했습니다.');
      })
      .finally(() => setIsLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const modeConfig = MODE_CONFIG[mode];

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      {/* 헤더 */}
      <div className="mb-8">
        <Link href="/input" className="text-sm text-stone-400 hover:text-stone-600 transition-colors">
          ← 재료 다시 입력
        </Link>
        <div className="mt-3 flex items-center gap-2">
          <span className="text-2xl">{modeConfig.icon}</span>
          <h1 className="text-2xl font-bold text-stone-800">{modeConfig.label}</h1>
          {cached && (
            <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-stone-100 text-stone-500">
              캐시
            </span>
          )}
        </div>

        {/* 입력 재료 태그 */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {ingredients.map((ing) => (
            <span key={ing} className="tag-chip">
              {ing}
            </span>
          ))}
        </div>
      </div>

      {/* 로딩 */}
      {isLoading && (
        <div className="text-center py-20">
          <div className="text-4xl mb-4 animate-bounce">🤖</div>
          <p className="text-stone-500">AI가 레시피를 찾고 있어요…</p>
          <p className="text-xs text-stone-400 mt-1">잠깐만 기다려 주세요</p>
        </div>
      )}

      {/* 에러 */}
      {error && (
        <div className="p-5 bg-red-50 border border-red-200 rounded-2xl text-center">
          <p className="text-red-600 font-medium">{error}</p>
          <Link
            href="/input"
            className="mt-3 inline-block text-sm text-primary-600 underline underline-offset-2"
          >
            재료 다시 입력하기
          </Link>
        </div>
      )}

      {/* 레시피 목록 */}
      {!isLoading && !error && (
        <>
          {recipes.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-4xl mb-3">😅</div>
              <p className="text-stone-500">해당 재료로 만들 수 있는 레시피를 찾지 못했어요</p>
              <Link
                href="/input"
                className="mt-4 inline-block px-6 py-3 bg-primary-500 text-white rounded-xl font-medium text-sm hover:bg-primary-600 transition-colors"
              >
                재료 다시 입력하기
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-stone-400">{recipes.length}개의 레시피를 찾았습니다</p>
              {recipes.map((recipe) => (
                <RecipeCard key={recipe.id} recipe={recipe} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function RecipesPage() {
  return (
    <Suspense fallback={<div className="text-center py-20 text-stone-400">로딩 중…</div>}>
      <RecipesContent />
    </Suspense>
  );
}
