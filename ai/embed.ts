import 'dotenv/config';
import OpenAI from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function createEmbedding(text: string): Promise<number[]> {
  const response = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: text,
  });
  return response.data[0].embedding;
}

export function recipeToText(recipe: {
  title: string;
  ingredients: string;
  category: string;
  cookingMethod: string;
}): string {
  return [
    `레시피: ${recipe.title}`,
    `카테고리: ${recipe.category}`,
    `조리방법: ${recipe.cookingMethod}`,
    `재료: ${recipe.ingredients}`,
  ].join('\n');
}
