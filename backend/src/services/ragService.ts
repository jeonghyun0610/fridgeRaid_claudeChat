import OpenAI from 'openai';
import { searchSimilarRecipes } from '../lib/qdrant.js';

let openaiClient: OpenAI | null = null;

const IS_RAG_ENABLED = !!(process.env.OPENAI_API_KEY && process.env.QDRANT_URL);

if (!IS_RAG_ENABLED) {
  console.log('[RAG] OpenAI/Qdrant not configured — RAG disabled');
}

function getOpenAI(): OpenAI {
  if (!openaiClient) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) throw new Error('OPENAI_API_KEY is not set');
    openaiClient = new OpenAI({ apiKey });
  }
  return openaiClient;
}

export async function generateEmbedding(text: string): Promise<number[]> {
  const openai = getOpenAI();
  const response = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: text,
  });
  return response.data[0].embedding;
}

export interface RagResult {
  id: string;
  title: string;
  ingredients: string;
  steps: string[];
  category: string;
  score: number;
}

export async function searchRelevantRecipes(ingredients: string[]): Promise<RagResult[]> {
  if (!IS_RAG_ENABLED) return [];

  const query = `레시피 재료: ${ingredients.join(', ')}`;
  const vector = await generateEmbedding(query);
  const results = await searchSimilarRecipes(vector, 5);

  return results
    .filter((r) => r.payload !== null)
    .map((r) => ({
      id: String(r.id),
      title: String(r.payload!['title'] ?? ''),
      ingredients: String(r.payload!['ingredients'] ?? ''),
      steps: (r.payload!['steps'] as string[]) || [],
      category: String(r.payload!['category'] ?? ''),
      score: r.score,
    }));
}
