'use client';

import Link from 'next/link';
import type { Recipe } from '@/lib/types';
import { DIFFICULTY_LABEL, SOURCE_LABEL } from '@/lib/types';

interface RecipeCardProps {
  recipe: Recipe;
}

const difficultyColor = {
  easy: 'text-green-600 bg-green-50',
  medium: 'text-amber-600 bg-amber-50',
  hard: 'text-red-600 bg-red-50',
};

export default function RecipeCard({ recipe }: RecipeCardProps) {
  const handleClick = () => {
    sessionStorage.setItem(`recipe_${recipe.id}`, JSON.stringify(recipe));
  };

  return (
    <Link href={`/recipes/${recipe.id}`} className="block group" onClick={handleClick}>
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden hover:shadow-lg hover:-translate-y-1 transition-all duration-200">
        {/* 매칭률 바 */}
        <div className="h-1 bg-stone-100">
          <div
            className="h-full bg-primary-500 transition-all"
            style={{ width: `${recipe.matchRate}%` }}
          />
        </div>

        <div className="p-5">
          {/* 상단 뱃지 */}
          <div className="flex items-center justify-between mb-3">
            <span
              className={`text-xs font-medium px-2.5 py-1 rounded-full ${difficultyColor[recipe.difficulty]}`}
            >
              {DIFFICULTY_LABEL[recipe.difficulty]}
            </span>
            <span className="text-xs text-stone-400">{SOURCE_LABEL[recipe.source]}</span>
          </div>

          {/* 제목 */}
          <h3 className="font-bold text-stone-800 text-lg leading-snug group-hover:text-primary-600 transition-colors">
            {recipe.title}
          </h3>

          {/* AI 코멘트 */}
          {recipe.aiComment && (
            <p className="mt-2 text-sm text-stone-500 line-clamp-2">{recipe.aiComment}</p>
          )}

          {/* 하단 메타 */}
          <div className="mt-4 flex items-center gap-4 text-sm text-stone-500">
            <span className="flex items-center gap-1">
              <ClockIcon />
              {recipe.cookTime}분
            </span>
            <span className="flex items-center gap-1">
              <MatchIcon />
              매칭 {recipe.matchRate}%
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

function ClockIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <circle cx="12" cy="12" r="10" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2" />
    </svg>
  );
}

function MatchIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}
