'use client';

import { useState, KeyboardEvent } from 'react';

interface IngredientInputProps {
  ingredients: string[];
  onChange: (ingredients: string[]) => void;
  expiryDates?: Record<string, string>;
  onExpiryChange?: (expiryDates: Record<string, string>) => void;
  showExpiry?: boolean;
  placeholder?: string;
}

export default function IngredientInput({
  ingredients,
  onChange,
  expiryDates = {},
  onExpiryChange,
  showExpiry = false,
  placeholder = '재료를 입력하고 Enter 또는 쉼표로 추가',
}: IngredientInputProps) {
  const [inputValue, setInputValue] = useState('');

  const addIngredient = (value: string) => {
    const trimmed = value.trim().replace(/,/g, '');
    if (!trimmed || ingredients.includes(trimmed)) return;
    onChange([...ingredients, trimmed]);
    setInputValue('');
  };

  const removeIngredient = (ingredient: string) => {
    onChange(ingredients.filter((i) => i !== ingredient));
    if (onExpiryChange && expiryDates[ingredient]) {
      const updated = { ...expiryDates };
      delete updated[ingredient];
      onExpiryChange(updated);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addIngredient(inputValue);
    } else if (e.key === 'Backspace' && !inputValue && ingredients.length > 0) {
      removeIngredient(ingredients[ingredients.length - 1]);
    }
  };

  const handleExpiryChange = (ingredient: string, date: string) => {
    onExpiryChange?.({ ...expiryDates, [ingredient]: date });
  };

  return (
    <div className="space-y-3">
      {/* 태그 입력 영역 */}
      <div
        className="min-h-[3.5rem] w-full flex flex-wrap gap-2 p-3 border-2 border-stone-200 rounded-xl bg-white focus-within:border-primary-400 transition-colors cursor-text"
        onClick={() => document.getElementById('ingredient-input')?.focus()}
      >
        {ingredients.map((ingredient) => (
          <span key={ingredient} className="tag-chip group">
            {ingredient}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                removeIngredient(ingredient);
              }}
              className="ml-1 text-primary-400 hover:text-primary-700 transition-colors"
            >
              ×
            </button>
          </span>
        ))}
        <input
          id="ingredient-input"
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => inputValue && addIngredient(inputValue)}
          placeholder={ingredients.length === 0 ? placeholder : ''}
          className="flex-1 min-w-[120px] outline-none bg-transparent text-sm text-stone-700 placeholder-stone-400"
        />
      </div>

      {/* 재빠른 추가 버튼 */}
      <div className="flex flex-wrap gap-2">
        {['달걀', '대파', '두부', '김치', '돼지고기', '당근', '양파', '감자'].map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => addIngredient(item)}
            disabled={ingredients.includes(item)}
            className="px-2.5 py-1 text-xs rounded-full border border-stone-200 text-stone-500 hover:border-primary-400 hover:text-primary-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            + {item}
          </button>
        ))}
      </div>

      {/* 유통기한 입력 (Mode 2) */}
      {showExpiry && ingredients.length > 0 && (
        <div className="mt-4 space-y-2">
          <p className="text-sm font-medium text-stone-600">유통기한 입력 (선택)</p>
          {ingredients.map((ingredient) => (
            <div key={ingredient} className="flex items-center gap-3">
              <span className="text-sm text-stone-700 w-20 truncate">{ingredient}</span>
              <input
                type="date"
                value={expiryDates[ingredient] || ''}
                onChange={(e) => handleExpiryChange(ingredient, e.target.value)}
                className="flex-1 text-sm px-3 py-1.5 border border-stone-200 rounded-lg focus:outline-none focus:border-primary-400"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
