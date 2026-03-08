'use client';

import type { Recipe } from '@/lib/types';
import { DIFFICULTY_LABEL, SOURCE_LABEL } from '@/lib/types';

interface RecipeDetailProps {
  recipe: Recipe;
}

export default function RecipeDetail({ recipe }: RecipeDetailProps) {
  return (
    <article className="max-w-2xl mx-auto space-y-8">
      {/* 헤더 */}
      <div>
        <div className="flex flex-wrap gap-2 mb-3">
          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-primary-100 text-primary-700">
            {DIFFICULTY_LABEL[recipe.difficulty]}
          </span>
          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-stone-100 text-stone-600">
            {SOURCE_LABEL[recipe.source]}
          </span>
          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-amber-50 text-amber-700">
            매칭 {recipe.matchRate}%
          </span>
        </div>
        <h1 className="text-2xl font-bold text-stone-800">{recipe.title}</h1>

        <div className="flex items-center gap-4 mt-3 text-sm text-stone-500">
          <span>조리시간 {recipe.cookTime}분</span>
          <span>재료 {recipe.ingredients.length}가지</span>
        </div>

        {recipe.aiComment && (
          <div className="mt-4 p-4 bg-primary-50 rounded-xl border border-primary-100">
            <p className="text-sm text-primary-700">
              <span className="font-semibold">AI 추천 이유: </span>
              {recipe.aiComment}
            </p>
          </div>
        )}
      </div>

      {/* 재료 */}
      <section>
        <h2 className="text-lg font-bold text-stone-700 mb-4">재료</h2>
        <div className="grid grid-cols-2 gap-2">
          {recipe.ingredients.map((ing, i) => (
            <div
              key={i}
              className={`flex items-center justify-between px-4 py-2.5 rounded-xl text-sm ${
                ing.isRequired
                  ? 'bg-primary-50 border border-primary-100'
                  : 'bg-stone-50 border border-stone-100'
              }`}
            >
              <span className="font-medium text-stone-700">{ing.name}</span>
              <span className="text-stone-500">{ing.amount}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 조리 순서 */}
      <section>
        <h2 className="text-lg font-bold text-stone-700 mb-4">조리 순서</h2>
        <ol className="space-y-4">
          {recipe.steps.map((step, i) => (
            <li key={i} className="flex gap-4">
              <span className="flex-shrink-0 w-7 h-7 flex items-center justify-center rounded-full bg-primary-500 text-white text-sm font-bold">
                {i + 1}
              </span>
              <p className="text-stone-700 leading-relaxed pt-0.5">{step}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* 출처 */}
      {recipe.source === 'public_data' && (
        <p className="text-xs text-stone-400">
          * 이 레시피는 농림수산식품교육문화정보원의 공공데이터를 활용하였습니다. (공공누리 1유형)
        </p>
      )}
    </article>
  );
}
