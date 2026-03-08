'use client';

import type { RecipeMode } from '@/lib/types';
import { MODE_CONFIG } from '@/lib/types';

interface ModeCardProps {
  mode: RecipeMode;
  selected: boolean;
  onClick: () => void;
}

export default function ModeCard({ mode, selected, onClick }: ModeCardProps) {
  const config = MODE_CONFIG[mode];

  return (
    <button
      onClick={onClick}
      className={`
        w-full p-5 rounded-2xl border-2 text-left transition-all duration-200
        hover:shadow-md hover:-translate-y-0.5
        ${
          selected
            ? 'border-primary-500 bg-primary-50 shadow-md -translate-y-0.5'
            : 'border-stone-200 bg-white hover:border-primary-300'
        }
      `}
    >
      <div className="flex items-start gap-3">
        <span className="text-3xl">{config.icon}</span>
        <div>
          <p className="font-bold text-stone-800">{config.label}</p>
          <p className="text-sm text-stone-500 mt-0.5">{config.description}</p>
        </div>
        {selected && (
          <span className="ml-auto text-primary-500">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
          </span>
        )}
      </div>
    </button>
  );
}
