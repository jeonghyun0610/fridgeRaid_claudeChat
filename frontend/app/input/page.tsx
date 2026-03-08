'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import ModeCard from '@/components/ModeCard';
import IngredientInput from '@/components/IngredientInput';
import type { RecipeMode } from '@/lib/types';

export default function InputPage() {
  const router = useRouter();
  const [mode, setMode] = useState<RecipeMode>('fridge_only');
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [expiryDates, setExpiryDates] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (ingredients.length === 0) {
      setError('재료를 하나 이상 입력해주세요.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const params = new URLSearchParams({
        mode,
        ingredients: ingredients.join(','),
        ...(Object.keys(expiryDates).length > 0 && {
          expiryDates: JSON.stringify(expiryDates),
        }),
      });

      router.push(`/recipes?${params.toString()}`);
    } catch {
      setError('오류가 발생했습니다. 다시 시도해주세요.');
      setIsLoading(false);
    }
  };

  const modes: RecipeMode[] = ['fridge_only', 'fridge_plus', 'exotic', 'planning'];

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="mb-8">
        <a href="/" className="text-sm text-stone-400 hover:text-stone-600 transition-colors">
          ← 홈으로
        </a>
        <h1 className="text-2xl font-bold text-stone-800 mt-3">재료 입력</h1>
        <p className="text-stone-500 mt-1">모드를 선택하고 재료를 입력해주세요</p>
      </div>

      {/* Step 1: 모드 선택 */}
      <section className="mb-8">
        <h2 className="text-sm font-semibold text-stone-500 uppercase tracking-wide mb-3">
          Step 1 — 모드 선택
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {modes.map((m) => (
            <ModeCard key={m} mode={m} selected={mode === m} onClick={() => setMode(m)} />
          ))}
        </div>
      </section>

      {/* Step 2: 재료 입력 */}
      <section className="mb-8">
        <h2 className="text-sm font-semibold text-stone-500 uppercase tracking-wide mb-3">
          Step 2 — 재료 입력
        </h2>
        <IngredientInput
          ingredients={ingredients}
          onChange={setIngredients}
          expiryDates={expiryDates}
          onExpiryChange={setExpiryDates}
          showExpiry={mode === 'fridge_plus'}
        />
        {ingredients.length > 0 && (
          <p className="text-xs text-stone-400 mt-2">{ingredients.length}가지 재료 입력됨</p>
        )}
      </section>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
          {error}
        </div>
      )}

      {/* 제출 */}
      <button
        onClick={handleSubmit}
        disabled={isLoading || ingredients.length === 0}
        className="w-full py-4 bg-primary-500 hover:bg-primary-600 disabled:bg-stone-300 text-white font-bold rounded-2xl text-lg transition-colors duration-200"
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            레시피 찾는 중…
          </span>
        ) : (
          'AI 레시피 추천받기 →'
        )}
      </button>
    </div>
  );
}
