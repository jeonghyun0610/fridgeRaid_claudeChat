'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import RecipeDetail from '@/components/RecipeDetail';
import type { Recipe } from '@/lib/types';

// 레시피 데이터는 URL state나 sessionStorage로 전달받음
export default function RecipeDetailPage({ params }: { params: { id: string } }) {
  const [recipe, setRecipe] = useState<Recipe | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem(`recipe_${params.id}`);
    if (stored) {
      setRecipe(JSON.parse(stored));
    }
  }, [params.id]);

  if (!recipe) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-10 text-center">
        <div className="text-4xl mb-3">🔍</div>
        <p className="text-stone-500">레시피를 찾을 수 없습니다.</p>
        <Link
          href="/input"
          className="mt-4 inline-block text-sm text-primary-600 underline underline-offset-2"
        >
          레시피 다시 검색하기
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <Link href="/recipes" className="text-sm text-stone-400 hover:text-stone-600 transition-colors mb-8 block">
        ← 레시피 목록으로
      </Link>
      <RecipeDetail recipe={recipe} />
    </div>
  );
}
