import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { supabase, IS_SUPABASE_MOCK } from '../lib/supabase.js';
import { mockDb } from '../lib/mockDb.js';

const router = Router();

const PantryItemSchema = z.object({
  name: z.string().min(1),
  quantity: z.string().optional(),
  expiryDate: z.string().optional(),
});

const AddItemsSchema = z.object({
  userId: z.string().uuid(),
  items: z.array(PantryItemSchema).min(1),
});

// POST /api/pantry/items
router.post('/items', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = AddItemsSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid request', details: parsed.error.flatten() });
    }
    const { userId, items } = parsed.data;

    if (IS_SUPABASE_MOCK) {
      const rows = mockDb.pantry.insert(
        userId,
        items.map((i) => ({
          user_id: userId,
          name: i.name,
          quantity: i.quantity ?? null,
          expiry_date: i.expiryDate ?? null,
        })),
      );
      return res.status(201).json({ items: rows });
    }

    const rows = items.map((item) => ({
      user_id: userId,
      name: item.name,
      quantity: item.quantity ?? null,
      expiry_date: item.expiryDate ?? null,
    }));
    const { data, error } = await supabase!.from('pantry_items').insert(rows).select();
    if (error) throw error;
    return res.status(201).json({ items: data });
  } catch (error) {
    next(error);
  }
});

// GET /api/pantry/items
router.get('/items', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.query['userId'] as string;
    if (!userId) return res.status(400).json({ error: 'userId is required' });

    if (IS_SUPABASE_MOCK) {
      return res.json({ items: mockDb.pantry.select(userId) });
    }

    const { data, error } = await supabase!
      .from('pantry_items')
      .select('*')
      .eq('user_id', userId)
      .order('expiry_date', { ascending: true, nullsFirst: false });
    if (error) throw error;
    return res.json({ items: data });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/pantry/items/:id
router.delete('/items/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    if (IS_SUPABASE_MOCK) {
      mockDb.pantry.delete(id);
      return res.json({ success: true });
    }

    const { error } = await supabase!.from('pantry_items').delete().eq('id', id);
    if (error) throw error;
    return res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

// GET /api/pantry/expiring
router.get('/expiring', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.query['userId'] as string;
    const daysAhead = parseInt((req.query['daysAhead'] as string) || '3', 10);
    if (!userId) return res.status(400).json({ error: 'userId is required' });

    if (IS_SUPABASE_MOCK) {
      return res.json({ items: mockDb.pantry.expiring(userId, daysAhead) });
    }

    const today = new Date();
    const future = new Date();
    future.setDate(today.getDate() + daysAhead);

    const { data, error } = await supabase!
      .from('pantry_items')
      .select('*')
      .eq('user_id', userId)
      .not('expiry_date', 'is', null)
      .lte('expiry_date', future.toISOString().split('T')[0])
      .gte('expiry_date', today.toISOString().split('T')[0])
      .order('expiry_date', { ascending: true });
    if (error) throw error;

    const items = (data || []).map((item) => {
      const expiry = new Date(item.expiry_date!);
      const daysLeft = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      return { ...item, daysLeft };
    });
    return res.json({ items });
  } catch (error) {
    next(error);
  }
});

// GET /api/pantry/curate
router.get('/curate', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.query['userId'] as string;
    if (!userId) return res.status(400).json({ error: 'userId is required' });

    const items = IS_SUPABASE_MOCK
      ? mockDb.pantry.select(userId).slice(0, 10)
      : await (async () => {
          const { data, error } = await supabase!
            .from('pantry_items')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: true })
            .limit(10);
          if (error) throw error;
          return data || [];
        })();

    const suggestions = items.map((item) => ({
      ingredient: item.name,
      message: `${item.name}을(를) 아직 사용하지 않으셨나요? 지금 사용할 수 있는 레시피를 확인해보세요!`,
      suggestedRecipes: [],
    }));

    return res.json({ suggestions });
  } catch (error) {
    next(error);
  }
});

export default router;
