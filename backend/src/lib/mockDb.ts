import { randomUUID } from 'crypto';

// Supabase 미연결 시 사용하는 인메모리 DB
export interface PantryRow {
  id: string;
  user_id: string;
  name: string;
  quantity: string | null;
  expiry_date: string | null;
  created_at: string;
}

const store = new Map<string, PantryRow[]>(); // userId → items

function getUserItems(userId: string): PantryRow[] {
  if (!store.has(userId)) store.set(userId, []);
  return store.get(userId)!;
}

export const mockDb = {
  pantry: {
    insert(userId: string, items: Omit<PantryRow, 'id' | 'created_at'>[]): PantryRow[] {
      const rows: PantryRow[] = items.map((item) => ({
        ...item,
        id: randomUUID(),
        created_at: new Date().toISOString(),
      }));
      getUserItems(userId).push(...rows);
      return rows;
    },

    select(userId: string): PantryRow[] {
      return [...getUserItems(userId)].sort((a, b) => {
        if (!a.expiry_date) return 1;
        if (!b.expiry_date) return -1;
        return a.expiry_date.localeCompare(b.expiry_date);
      });
    },

    delete(id: string): void {
      for (const [userId, items] of store.entries()) {
        const idx = items.findIndex((i) => i.id === id);
        if (idx !== -1) {
          items.splice(idx, 1);
          store.set(userId, items);
          return;
        }
      }
    },

    expiring(userId: string, daysAhead: number): (PantryRow & { daysLeft: number })[] {
      const today = new Date();
      const future = new Date();
      future.setDate(today.getDate() + daysAhead);
      const todayStr = today.toISOString().split('T')[0]!;
      const futureStr = future.toISOString().split('T')[0]!;

      return getUserItems(userId)
        .filter(
          (i) => i.expiry_date && i.expiry_date >= todayStr && i.expiry_date <= futureStr,
        )
        .map((i) => {
          const expiry = new Date(i.expiry_date!);
          const daysLeft = Math.ceil(
            (expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
          );
          return { ...i, daysLeft };
        })
        .sort((a, b) => a.daysLeft - b.daysLeft);
    },
  },
};
