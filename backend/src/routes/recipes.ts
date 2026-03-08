import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { generateRecipes, RecipeMode } from '../services/recipeService.js';

const router = Router();

const GenerateRequestSchema = z.object({
  mode: z.enum(['fridge_only', 'fridge_plus', 'exotic', 'planning']),
  ingredients: z.array(z.string().min(1)).min(1).max(20),
  expiryDates: z.record(z.string()).optional(),
  userId: z.string().uuid().optional(),
});

router.post('/generate', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = GenerateRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Invalid request',
        details: parsed.error.flatten(),
      });
    }

    const { mode, ingredients, expiryDates, userId } = parsed.data;

    const result = await generateRecipes(
      mode as RecipeMode,
      ingredients,
      expiryDates,
      userId,
    );

    return res.json(result);
  } catch (error) {
    next(error);
  }
});

export default router;
