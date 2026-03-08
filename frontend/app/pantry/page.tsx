'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import IngredientInput from '@/components/IngredientInput';
import { getPantryItems, addPantryItems, deletePantryItem, getExpiringItems } from '@/lib/api';
import type { PantryItem } from '@/lib/types';

// 데모용 임시 userId (실제 서비스에서는 Supabase Auth 사용)
const DEMO_USER_ID = '00000000-0000-0000-0000-000000000001';

export default function PantryPage() {
  const [items, setItems] = useState<PantryItem[]>([]);
  const [expiringItems, setExpiringItems] = useState<(PantryItem & { daysLeft: number })[]>([]);
  const [newIngredients, setNewIngredients] = useState<string[]>([]);
  const [newExpiryDates, setNewExpiryDates] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const loadPantry = async () => {
    try {
      const [pantry, expiring] = await Promise.all([
        getPantryItems(DEMO_USER_ID),
        getExpiringItems(DEMO_USER_ID, 5),
      ]);
      setItems(pantry.items);
      setExpiringItems(expiring.items);
    } catch (err) {
      console.error('Failed to load pantry:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPantry();
  }, []);

  const handleAdd = async () => {
    if (newIngredients.length === 0) return;
    setIsSaving(true);
    try {
      await addPantryItems(
        DEMO_USER_ID,
        newIngredients.map((name) => ({
          name,
          expiryDate: newExpiryDates[name],
        })),
      );
      setNewIngredients([]);
      setNewExpiryDates({});
      await loadPantry();
    } catch (err) {
      console.error('Failed to add items:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deletePantryItem(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
    } catch (err) {
      console.error('Failed to delete item:', err);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="mb-8">
        <Link href="/" className="text-sm text-stone-400 hover:text-stone-600 transition-colors">
          ← 홈으로
        </Link>
        <h1 className="text-2xl font-bold text-stone-800 mt-3">내 냉장고</h1>
        <p className="text-stone-500 mt-1">재료를 등록하고 유통기한을 관리하세요</p>
      </div>

      {/* 유통기한 임박 알림 */}
      {expiringItems.length > 0 && (
        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-2xl">
          <h2 className="text-sm font-bold text-amber-700 mb-2">⚠️ 유통기한 임박 재료</h2>
          <div className="space-y-1.5">
            {expiringItems.map((item) => (
              <div key={item.id} className="flex items-center justify-between text-sm">
                <span className="text-amber-800 font-medium">{item.name}</span>
                <span className="text-amber-600">{item.daysLeft}일 남음</span>
              </div>
            ))}
          </div>
          <Link
            href={`/input?mode=fridge_plus&ingredients=${expiringItems.map((i) => i.name).join(',')}`}
            className="mt-3 inline-block text-xs text-amber-700 underline underline-offset-2"
          >
            이 재료로 레시피 찾기 →
          </Link>
        </div>
      )}

      {/* 재료 추가 */}
      <section className="mb-8">
        <h2 className="text-sm font-semibold text-stone-500 uppercase tracking-wide mb-3">
          재료 추가
        </h2>
        <IngredientInput
          ingredients={newIngredients}
          onChange={setNewIngredients}
          expiryDates={newExpiryDates}
          onExpiryChange={setNewExpiryDates}
          showExpiry={true}
          placeholder="재료 이름 입력 후 Enter"
        />
        <button
          onClick={handleAdd}
          disabled={isSaving || newIngredients.length === 0}
          className="mt-3 w-full py-3 bg-primary-500 hover:bg-primary-600 disabled:bg-stone-300 text-white font-semibold rounded-xl transition-colors"
        >
          {isSaving ? '저장 중…' : '냉장고에 추가'}
        </button>
      </section>

      {/* 현재 재료 목록 */}
      <section>
        <h2 className="text-sm font-semibold text-stone-500 uppercase tracking-wide mb-3">
          냉장고 목록 ({items.length}가지)
        </h2>

        {isLoading ? (
          <div className="py-8 text-center text-stone-400">로딩 중…</div>
        ) : items.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-stone-400 text-sm">아직 등록된 재료가 없어요</p>
          </div>
        ) : (
          <div className="space-y-2">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between px-4 py-3 bg-white rounded-xl border border-stone-200"
              >
                <div>
                  <span className="font-medium text-stone-700">{item.name}</span>
                  {item.quantity && (
                    <span className="ml-2 text-sm text-stone-400">{item.quantity}</span>
                  )}
                  {item.expiry_date && (
                    <p className="text-xs text-stone-400 mt-0.5">
                      유통기한: {new Date(item.expiry_date).toLocaleDateString('ko-KR')}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => handleDelete(item.id)}
                  className="text-stone-300 hover:text-red-400 transition-colors p-1"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 레시피 찾기 버튼 */}
      {items.length > 0 && (
        <div className="mt-8">
          <Link
            href={`/input?ingredients=${items.map((i) => i.name).join(',')}`}
            className="block w-full py-3 text-center bg-primary-500 hover:bg-primary-600 text-white font-semibold rounded-xl transition-colors"
          >
            냉장고 재료로 레시피 찾기 →
          </Link>
        </div>
      )}
    </div>
  );
}
